import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GLB_URL = './assets/sensa-mascot.glb?v=3';
const POSTER_STORAGE_KEY = 'sensa_mascot_poster_v3';
const LEAF_PREFIX = 'leaf_';
const ICON_PREFIX = 'icon_';
const VALID_PILLARS = new Set(['health', 'fitness', 'nutrition', 'learning']);

// Outward radial directions away from the center eyes so hovered leaves open outward
const LEAF_OUTWARD = {
  health: { x: -0.707, y: 0.707 },
  fitness: { x: 0.707, y: 0.707 },
  learning: { x: -0.707, y: -0.707 },
  nutrition: { x: 0.707, y: -0.707 },
};

export class Mascot3D {
  constructor(container, { onHover, onSelect } = {}) {
    this.container = container;
    this.onHover = onHover || (() => {});
    this.onSelect = onSelect || (() => {});

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.pivot = null;
    this.baseFitDist = 0;
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2(99, 99);
    this.globalPointer = { x: 0, y: 0 };

    this.leaves = new Map();
    this.interactiveMeshes = [];
    this.eyes = [];

    this.raycastHovered = null;
    this.externalHovered = null;
    this.activeHovered = null;

    this.clock = new THREE.Clock();
    this.nextBlinkAt = 2.8 + Math.random() * 2.5;
    this.blinkProgress = -1;

    this.rafId = null;
    this.resizeObserver = null;
    this.pointerDownPos = null;
    this.isThinking = false;
    this.isActive = true;
    this.isModelReady = false;
    this.disposed = false;

    this.init();
  }

  setThinking(flag) {
    this.isThinking = Boolean(flag);
  }

  setActive(flag) {
    const next = Boolean(flag);
    if (this.isActive === next) return;
    this.isActive = next;
    if (this.isActive && this.isModelReady && !document.hidden) {
      this.clock.getDelta();
      this.handleResize();
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  init() {
    const width = Math.max(this.container.clientWidth || 400, 64);
    const height = Math.max(this.container.clientHeight || 380, 64);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      this.showFallback();
      return;
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50);
    this.camera.position.set(0, 0.05, 5.2);

    this.setupLights();
    this.loadModel();
  }

  setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xc9d9ce, 1.35);
    hemi.position.set(0, 4, 2);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffdf8, 1.45);
    key.position.set(-2.4, 3.2, 4.4);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xeef6f1, 0.72);
    fill.position.set(3.2, 0.6, 3.0);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xd9efe1, 0.85);
    rim.position.set(0.4, 2.8, -3.6);
    this.scene.add(rim);
  }

  async loadModel() {
    const loader = new GLTFLoader();
    const onParsed = (gltf) => this.handleModelLoaded(gltf);
    const onError = () => {
      if (!this.disposed) this.showFallback();
    };

    try {
      const prefetched = window.__sensaGlbPromise
        ? await window.__sensaGlbPromise
        : null;
      if (this.disposed) return;

      if (prefetched && prefetched.byteLength > 0) {
        loader.parse(prefetched, '', onParsed, onError);
        return;
      }
    } catch {
      // fall through to standard loader.load
    }

    loader.load(GLB_URL, onParsed, undefined, onError);
  }

  handleModelLoaded(gltf) {
    if (this.disposed) return;

    const root = gltf.scene;
    this.pivot = new THREE.Group();
    this.pivot.add(root);
    this.scene.add(this.pivot);

    // Center and frame the mascot comfortably
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    root.position.sub(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 2.5;
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const fitDist = (maxDim / 2) / Math.tan(fovRad / 2);
    this.baseFitDist = fitDist * 1.38;
    this.updateCameraFraming();

    this.indexSceneObjects(root);

    const canvas = this.renderer.domElement;
    const hasPoster = Boolean(this.container.querySelector('#mascotPoster'));
    if (hasPoster) {
      // Instant swap with zero opacity flash when poster is already visible
      canvas.classList.add('is-ready');
    }
    this.container.appendChild(canvas);

    // Render frame 1 immediately so it's painted before poster removal
    this.renderer.render(this.scene, this.camera);
    this.capturePosterSnapshot(canvas);

    this.isModelReady = true;
    this.bindEvents();

    if (hasPoster) {
      requestAnimationFrame(() => {
        const posterEl = this.container.querySelector('#mascotPoster');
        if (posterEl) posterEl.remove();
      });
    } else {
      requestAnimationFrame(() => canvas.classList.add('is-ready'));
    }

    if (this.isActive && !document.hidden) {
      this.startLoop();
    }
  }

  capturePosterSnapshot(canvas) {
    try {
      if (localStorage.getItem(POSTER_STORAGE_KEY)) return;
      if (canvas.width < 120 || canvas.height < 120) return;

      // Downscale to compact 420px WebP/PNG so localStorage stays tiny (~15-30 KB)
      const maxEdge = 420;
      const scale = Math.min(1, maxEdge / Math.max(canvas.width, canvas.height));
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(1, Math.round(canvas.width * scale));
      tmp.height = Math.max(1, Math.round(canvas.height * scale));
      const ctx = tmp.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(canvas, 0, 0, tmp.width, tmp.height);

      let dataUrl = tmp.toDataURL('image/webp', 0.88);
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = tmp.toDataURL('image/png');
      }
      if (dataUrl.length < 180000) {
        localStorage.setItem(POSTER_STORAGE_KEY, dataUrl);
      }
    } catch {
      // ignore storage quota or security errors
    }
  }

  indexSceneObjects(root) {
    root.traverse((obj) => {
      const name = (obj.name || '').toLowerCase();

      if (name.startsWith(LEAF_PREFIX)) {
        const pillar = name.slice(LEAF_PREFIX.length);
        if (VALID_PILLARS.has(pillar)) {
          // Clone leaf material so hover highlight affects only this leaf
          let leafMaterial = null;
          if (obj.isMesh && obj.material && !Array.isArray(obj.material)) {
            obj.material = obj.material.clone();
            obj.material.emissive = new THREE.Color(0x28784b);
            obj.material.emissiveIntensity = 0;
            leafMaterial = obj.material;
          }

          // Compute outward direction in parent space away from center
          const fallbackDir = LEAF_OUTWARD[pillar] || { x: 0, y: 0 };
          const len2d = Math.hypot(obj.position.x, obj.position.y);
          const outDir = len2d > 0.05
            ? { x: obj.position.x / len2d, y: obj.position.y / len2d }
            : fallbackDir;

          this.leaves.set(pillar, {
            object: obj,
            material: leafMaterial,
            outDir,
            basePos: obj.position.clone(),
            baseScale: obj.scale.clone(),
            hoverAmount: 0,
          });
        }
      }

      if (name === 'eye_left' || name === 'eye_right') {
        this.eyes.push({
          object: obj,
          basePos: obj.position.clone(),
          baseScale: obj.scale.clone(),
        });
      }

      if (obj.isMesh) {
        const pillar = this.findPillarFromObject(obj);
        if (pillar) {
          obj.userData.pillar = pillar;
          this.interactiveMeshes.push(obj);
        }
      }
    });
  }

  findPillarFromObject(obj) {
    let cur = obj;
    while (cur) {
      const name = (cur.name || '').toLowerCase();
      if (name.startsWith(LEAF_PREFIX)) {
        const key = name.slice(LEAF_PREFIX.length);
        if (VALID_PILLARS.has(key)) return key;
      }
      if (name.startsWith(ICON_PREFIX)) {
        const key = name.slice(ICON_PREFIX.length);
        if (VALID_PILLARS.has(key)) return key;
      }
      cur = cur.parent;
    }
    return null;
  }

  setHighlightedPillar(pillarKey) {
    this.externalHovered = pillarKey && VALID_PILLARS.has(pillarKey) ? pillarKey : null;
    this.syncHoverState();
  }

  syncHoverState() {
    const next = this.raycastHovered || this.externalHovered || null;
    if (next !== this.activeHovered) {
      this.activeHovered = next;
      if (this.renderer && this.renderer.domElement) {
        this.renderer.domElement.style.cursor = this.raycastHovered ? 'pointer' : 'default';
      }
      this.onHover(this.activeHovered);
    }
  }

  bindEvents() {
    const canvas = this.renderer.domElement;

    this._onWindowPointerMove = (e) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      this.globalPointer.x = (e.clientX / vw) * 2 - 1;
      this.globalPointer.y = -((e.clientY / vh) * 2 - 1);
    };

    this._onCanvasPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.updateRaycast();
    };

    this._onCanvasPointerLeave = () => {
      this.pointerNdc.set(99, 99);
      this.raycastHovered = null;
      this.syncHoverState();
    };

    this._onCanvasPointerDown = (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this._onCanvasPointerUp = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this.updateRaycast();
      }

      if (this.pointerDownPos) {
        const dx = e.clientX - this.pointerDownPos.x;
        const dy = e.clientY - this.pointerDownPos.y;
        this.pointerDownPos = null;
        if (Math.hypot(dx, dy) > 10) return;
      }

      if (this.raycastHovered) {
        this.onSelect(this.raycastHovered);
      }
    };

    this._onVisibilityChange = () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (this.isActive && this.isModelReady) {
        this.clock.getDelta();
        this.startLoop();
      }
    };

    window.addEventListener('pointermove', this._onWindowPointerMove, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibilityChange);
    canvas.addEventListener('pointermove', this._onCanvasPointerMove);
    canvas.addEventListener('pointerleave', this._onCanvasPointerLeave);
    canvas.addEventListener('pointerdown', this._onCanvasPointerDown);
    canvas.addEventListener('pointerup', this._onCanvasPointerUp);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
    }
  }

  updateCameraFraming() {
    if (!this.camera || !this.baseFitDist) return;
    const aspect = this.camera.aspect || 1;
    const aspectCompensation = aspect < 1 ? 1 / aspect : 1;
    this.camera.position.set(0, 0, this.baseFitDist * aspectCompensation);
    this.camera.lookAt(0, 0, 0);
  }

  handleResize() {
    if (!this.renderer || !this.camera) return;
    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    if (!cw || !ch) return;
    const width = Math.max(cw, 64);
    const height = Math.max(ch, 64);

    // Keep backing buffer crisp (>= 260px) during compact/FLIP scaling
    const minEdgeBoost = Math.max(1, 260 / Math.max(width, height));
    const renderW = Math.round(width * minEdgeBoost);
    const renderH = Math.round(height * minEdgeBoost);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.updateCameraFraming();
    this.renderer.setSize(renderW, renderH, false);

    // Immediately redraw after setSize so the WebGL canvas never blinks blank
    if (this.isModelReady) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  updateRaycast() {
    if (!this.camera || !this.interactiveMeshes.length) return;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactiveMeshes, false);
    this.raycastHovered = hits.length > 0 ? hits[0].object.userData.pillar || null : null;
    this.syncHoverState();
  }

  startLoop() {
    if (this.rafId !== null || this.disposed) return;
    this.animate();
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  animate() {
    if (this.disposed || !this.isActive || document.hidden) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    if (this.pivot) {
      // Gentle idle float (and livelier playful bob when thinking/replying)
      const bobSpeed = this.isThinking ? 4.2 : 1.5;
      const bobAmp = this.isThinking ? 0.08 : 0.045;
      this.pivot.position.y = Math.sin(elapsed * bobSpeed) * bobAmp;
      const targetRotY = THREE.MathUtils.clamp(this.globalPointer.x * 0.16, -0.18, 0.18);
      const targetRotX = THREE.MathUtils.clamp(-this.globalPointer.y * 0.11, -0.12, 0.12);
      const targetRotZ = this.isThinking ? Math.sin(elapsed * 3.4) * 0.06 : 0;
      this.pivot.rotation.y += (targetRotY - this.pivot.rotation.y) * Math.min(1, dt * 5.5);
      this.pivot.rotation.x += (targetRotX - this.pivot.rotation.x) * Math.min(1, dt * 5.5);
      this.pivot.rotation.z += (targetRotZ - this.pivot.rotation.z) * Math.min(1, dt * 6);
    }

    // Per-leaf smooth outward bloom & soft highlight (never clips over center eyes)
    let maxLeafHover = 0;
    for (const [pillar, leaf] of this.leaves.entries()) {
      const target = this.activeHovered === pillar ? 1 : 0;
      leaf.hoverAmount += (target - leaf.hoverAmount) * Math.min(1, dt * 11);
      if (leaf.hoverAmount > maxLeafHover) maxLeafHover = leaf.hoverAmount;

      const scaleXY = 1 + leaf.hoverAmount * 0.032;
      const scaleZ = 1 + leaf.hoverAmount * 0.01;
      leaf.object.scale.set(
        leaf.baseScale.x * scaleXY,
        leaf.baseScale.y * scaleXY,
        leaf.baseScale.z * scaleZ
      );
      leaf.object.position.set(
        leaf.basePos.x + leaf.outDir.x * leaf.hoverAmount * 0.055,
        leaf.basePos.y + leaf.outDir.y * leaf.hoverAmount * 0.055,
        leaf.basePos.z + leaf.hoverAmount * 0.018
      );

      if (leaf.material) {
        leaf.material.emissiveIntensity = leaf.hoverAmount * 0.24;
      }
    }

    // Eye cursor tracking + periodic blink (stays cleanly in front of leaves)
    if (this.eyes.length) {
      if (this.blinkProgress < 0 && elapsed >= this.nextBlinkAt) {
        this.blinkProgress = 0;
      }

      let blinkScaleY = 1;
      if (this.blinkProgress >= 0) {
        this.blinkProgress += dt / 0.17;
        if (this.blinkProgress >= 1) {
          this.blinkProgress = -1;
          this.nextBlinkAt = elapsed + 3.2 + Math.random() * 3.2;
        } else {
          const wave = Math.sin(this.blinkProgress * Math.PI);
          blinkScaleY = 1 - wave * 0.86;
        }
      }

      const lookX = THREE.MathUtils.clamp(this.globalPointer.x * 0.026, -0.028, 0.028);
      const lookY = THREE.MathUtils.clamp(this.globalPointer.y * 0.02, -0.022, 0.022);
      const eyeForwardZ = maxLeafHover * 0.012;

      for (const eye of this.eyes) {
        eye.object.position.x += (eye.basePos.x + lookX - eye.object.position.x) * Math.min(1, dt * 9);
        eye.object.position.y += (eye.basePos.y + lookY - eye.object.position.y) * Math.min(1, dt * 9);
        eye.object.position.z += (eye.basePos.z + eyeForwardZ - eye.object.position.z) * Math.min(1, dt * 11);
        eye.object.scale.y = eye.baseScale.y * blinkScaleY;
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  showFallback() {
    this.container.innerHTML = `<img src="./assets/sensa-mascot-preview.png" alt="Sensa 3D clover mascot" class="mascot-fallback-img" />`;
  }

  dispose() {
    this.disposed = true;
    this.stopLoop();
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this._onWindowPointerMove) {
      window.removeEventListener('pointermove', this._onWindowPointerMove);
    }
    if (this._onVisibilityChange) {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
}
