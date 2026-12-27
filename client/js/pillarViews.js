import { formatTime } from './config.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLevelBand(pct) {
  if (pct >= 100) return { level: 'high', label: 'Goal Met', note: 'Daily target reached' };
  if (pct >= 50) return { level: 'medium', label: 'On Track', note: 'Good progress today' };
  if (pct > 0) return { level: 'light', label: 'Started', note: 'Keep building' };
  return { level: 'fresh', label: 'Not Logged', note: 'Ready to log' };
}

function isSameLocalDay(tsA, tsB) {
  const a = new Date(tsA);
  const b = new Date(tsB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// ============================================================================
// SHARED FLAT ICONS FOR VISUAL PRESET CARDS
// ============================================================================
export const PILLAR_ICONS = {
  water: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
  sleep: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  pill: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 20.5 19 12a4.95 4.95 0 1 0-7-7l-8.5 8.5a4.95 4.95 0 1 0 7 7z"/><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"/></svg>`,
  protein: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4.5 0 8 3.6 8 8.5 0 4.2-3 7.5-8 9.5-5-2-8-5.3-8-9.5C4 6.6 7.5 3 12 3z"/><circle cx="12" cy="11" r="2.5"/></svg>`,
  carbs: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13a8 8 0 0 0 16 0H4z"/><path d="M7 13V9a5 5 0 0 1 10 0v4"/><line x1="9" y1="20" x2="15" y2="20"/></svg>`,
  fats: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3.5 0 6.5 4.8 6.5 10a6.5 6.5 0 1 1-13 0c0-5.2 3-10 6.5-10z"/><circle cx="12" cy="14" r="2.5"/></svg>`,
  cup: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
  book: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a3 3 0 0 1 2 1 3 3 0 0 1 2-1h5.5A2.5 2.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3.5A1.5 1.5 0 0 1 2 18.5v-13z"/><path d="M12 4v17"/></svg>`,
  code: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
  focus: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
  notes: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
};

// ============================================================================
// 1. HEALTH — INTERACTIVE ORGAN & BODY SYSTEMS MAP
// ============================================================================
export const HEALTH_ORGANS = {
  sleep: {
    key: 'sleep',
    label: 'Brain & Sleep',
    region: 'Rest & Circadian',
    category: 'sleep',
    goal: 8,
    unit: 'hrs',
    inputLabel: 'Hours',
    keywords: ['sleep', 'nap', 'rest', 'brain', 'сон', 'дрем'],
  },
  eye_care: {
    key: 'eye_care',
    label: 'Eyes',
    region: 'Vision & Screen Care',
    category: 'eye_care',
    goal: 20,
    unit: 'min',
    inputLabel: 'Minutes',
    keywords: ['eye', 'vision', 'screen', 'drop', 'глаз', 'зрен'],
  },
  recovery: {
    key: 'recovery',
    label: 'Heart & Recovery',
    region: 'Cardio & Stress',
    category: 'recovery',
    goal: 30,
    unit: 'min',
    inputLabel: 'Minutes',
    keywords: ['heart', 'breath', 'recover', 'meditat', 'sauna', 'cold', 'сердц', 'дыхан', 'восстанов'],
  },
  hydration: {
    key: 'hydration',
    label: 'Hydration',
    region: 'Kidneys & Fluids',
    category: 'hydration',
    goal: 2000,
    unit: 'ml',
    inputLabel: 'Milliliters (ml)',
    keywords: ['water', 'hydrat', 'electrolyte', 'tea', 'вод', 'гидрат'],
  },
  medication: {
    key: 'medication',
    label: 'Meds & Vitamins',
    region: 'Daily Intake',
    category: 'medication',
    goal: 2,
    unit: 'dose',
    inputLabel: 'Doses',
    keywords: ['med', 'vitamin', 'pill', 'omega', 'magnesium', 'dose', 'витамин', 'таблет', 'лекарств'],
  },
};

export const HEALTH_ORGAN_ORDER = ['hydration', 'sleep', 'recovery', 'eye_care', 'medication'];

export const HEALTH_PRESETS = [
  // Hydration
  { id: 'h_glass', name: 'Glass of Water', group: 'hydration', category: 'hydration', meta: '250 ml', defaultVal: 250, unit: 'ml', icon: 'water' },
  { id: 'h_bottle', name: 'Water Bottle', group: 'hydration', category: 'hydration', meta: '500 ml', defaultVal: 500, unit: 'ml', icon: 'water' },
  { id: 'h_electrolyte', name: 'Electrolytes', group: 'hydration', category: 'hydration', meta: '400 ml', defaultVal: 400, unit: 'ml', icon: 'water' },
  { id: 'h_herbal', name: 'Herbal Tea', group: 'hydration', category: 'hydration', meta: '300 ml', defaultVal: 300, unit: 'ml', icon: 'cup' },
  // Sleep
  { id: 'h_night_sleep', name: 'Night Sleep', group: 'sleep', category: 'sleep', meta: '7–8 hrs', defaultVal: 8, unit: 'hrs', icon: 'sleep' },
  { id: 'h_power_nap', name: 'Power Nap', group: 'sleep', category: 'sleep', meta: '0.5 hrs', defaultVal: 0.5, unit: 'hrs', icon: 'sleep' },
  // Recovery / Heart
  { id: 'h_breathing', name: 'Box Breathing', group: 'recovery', category: 'recovery', meta: '10 min', defaultVal: 10, unit: 'min', icon: 'heart' },
  { id: 'h_meditation', name: 'Mindful Reset', group: 'recovery', category: 'recovery', meta: '15 min', defaultVal: 15, unit: 'min', icon: 'heart' },
  { id: 'h_cold_shower', name: 'Cold Shower', group: 'recovery', category: 'recovery', meta: '5 min', defaultVal: 5, unit: 'min', icon: 'heart' },
  { id: 'h_stretch', name: 'Evening Stretch', group: 'recovery', category: 'recovery', meta: '15 min', defaultVal: 15, unit: 'min', icon: 'heart' },
  // Eye Care
  { id: 'h_202020', name: '20-20-20 Break', group: 'eye_care', category: 'eye_care', meta: '5 min', defaultVal: 5, unit: 'min', icon: 'eye' },
  { id: 'h_screen_rest', name: 'Screen-Free Walk', group: 'eye_care', category: 'eye_care', meta: '15 min', defaultVal: 15, unit: 'min', icon: 'eye' },
  { id: 'h_eye_drops', name: 'Eye Drops & Rest', group: 'eye_care', category: 'eye_care', meta: '5 min', defaultVal: 5, unit: 'min', icon: 'eye' },
  // Medication & Vitamins
  { id: 'h_vit_d', name: 'Vitamin D3', group: 'medication', category: 'medication', meta: '1 dose', defaultVal: 1, unit: 'dose', icon: 'pill' },
  { id: 'h_omega', name: 'Omega-3', group: 'medication', category: 'medication', meta: '1 dose', defaultVal: 1, unit: 'dose', icon: 'pill' },
  { id: 'h_magnesium', name: 'Magnesium', group: 'medication', category: 'medication', meta: '1 dose', defaultVal: 1, unit: 'dose', icon: 'pill' },
  { id: 'h_presc', name: 'Daily Medication', group: 'medication', category: 'medication', meta: '1 dose', defaultVal: 1, unit: 'dose', icon: 'pill' },
];

const HEALTH_BODY_SILHOUETTE =
  'M 150 22 C 132 22 120 34 120 53 C 120 67 127 79 135 85 C 134 94 128 101 116 106 L 86 116 C 68 122 58 138 56 162 L 50 256 C 49 270 57 278 66 276 C 74 274 79 266 81 252 L 88 176 L 94 176 L 98 286 L 92 366 C 91 378 99 386 111 386 L 138 386 L 146 312 L 154 312 L 162 386 L 189 386 C 201 386 209 378 208 366 L 202 286 L 206 176 L 212 176 L 219 252 C 221 266 226 274 234 276 C 243 278 251 270 250 256 L 244 162 C 242 138 232 122 214 116 L 184 106 C 172 101 166 94 165 85 C 173 79 180 67 180 53 C 180 34 168 22 150 22 Z';

const HEALTH_ORGAN_SHAPES = {
  sleep: [
    'M 150 29 C 137 29 128 36 128 45 C 128 50 133 53 139 53 L 148 53 L 148 29 Z',
    'M 150 29 C 163 29 172 36 172 45 C 172 50 167 53 161 53 L 152 53 L 152 29 Z',
  ],
  eye_care: [
    'M 131 61 C 135 57 142 57 146 61 C 142 65 135 65 131 61 Z',
    'M 154 61 C 158 57 165 57 169 61 C 165 65 158 65 154 61 Z',
  ],
  recovery: [
    'M 152 136 C 146 126 132 127 129 138 C 126 149 137 160 152 172 C 167 160 178 149 175 138 C 172 127 158 126 152 136 Z',
  ],
  medication: [
    'M 132 184 C 144 180 162 183 171 194 C 177 204 173 218 161 223 C 149 227 134 222 128 212 C 123 203 125 189 132 184 Z',
  ],
  hydration: [
    'M 122 232 C 110 232 105 244 108 258 C 111 271 121 279 130 274 C 137 270 137 259 133 253 C 137 245 133 232 122 232 Z',
    'M 178 232 C 190 232 195 244 192 258 C 189 271 179 279 170 274 C 163 270 163 259 167 253 C 163 245 167 232 178 232 Z',
  ],
};

function computeHealthStates(entries) {
  const now = Date.now();
  const map = {};
  for (const key of HEALTH_ORGAN_ORDER) {
    map[key] = {
      ...HEALTH_ORGANS[key],
      todayTotal: 0,
      pct: 0,
      sessions: [],
    };
  }

  for (const entry of entries || []) {
    if (entry.pillar && entry.pillar !== 'health') continue;
    let key = HEALTH_ORGANS[entry.category] ? entry.category : null;
    if (!key) {
      const text = `${entry.title || ''} ${entry.note || ''}`.toLowerCase();
      key = HEALTH_ORGAN_ORDER.find((k) => HEALTH_ORGANS[k].keywords.some((kw) => text.includes(kw))) || 'hydration';
    }
    const target = map[key];
    target.sessions.push(entry);

    const isToday = !entry.loggedAt || isSameLocalDay(entry.loggedAt, now);
    if (isToday) {
      let val = Number(entry.value) || 0;
      const u = String(entry.unit || '').toLowerCase();
      if (key === 'hydration' && u === 'l') val *= 1000;
      if (key === 'sleep' && (u === 'min' || u === 'minutes')) val = val / 60;
      target.todayTotal += val;
    }
  }

  for (const key of HEALTH_ORGAN_ORDER) {
    const item = map[key];
    item.todayTotal = Math.round(item.todayTotal * 10) / 10;
    item.pct = Math.min(100, Math.round((item.todayTotal / item.goal) * 100));
    item.sessions.sort((a, b) => (new Date(b.loggedAt || 0).getTime()) - (new Date(a.loggedAt || 0).getTime()));
  }

  return map;
}

export class HealthBodyView {
  constructor(container, { onLogItem, onEditEntry, onDeleteEntry, onSelectFilter }) {
    this.container = container;
    this.onLogItem = onLogItem || (() => {});
    this.onEditEntry = onEditEntry || (() => {});
    this.onDeleteEntry = onDeleteEntry || (() => {});
    this.onSelectFilter = onSelectFilter || (() => {});
    this.selectedKey = 'hydration';
    this.entries = [];
  }

  render(entries) {
    this.entries = Array.isArray(entries) ? entries : [];
    const states = computeHealthStates(this.entries);
    const active = states[this.selectedKey] || states.hydration;
    const band = getLevelBand(active.pct);

    const orderedKeys = HEALTH_ORGAN_ORDER.filter((k) => k !== this.selectedKey);
    orderedKeys.push(this.selectedKey);

    const organsSvg = orderedKeys
      .map((key) => {
        const b = getLevelBand(states[key].pct).level;
        const sel = key === this.selectedKey ? ' is-selected' : '';
        const paths = HEALTH_ORGAN_SHAPES[key].map((d) => `<path d="${d}" />`).join('');
        return `<g class="muscle-group load-${b}${sel}" data-organ="${key}" tabindex="0" role="button" aria-label="${escapeHtml(states[key].label)}">${paths}</g>`;
      })
      .join('');

    this.container.innerHTML = `
      <div class="fitness-body-grid">
        <div class="body-map-card">
          <div class="body-map-top">
            <h2 class="body-map-heading">Body Systems</h2>
          </div>

          <div class="body-svg-stage">
            <svg class="body-svg health-body-svg" viewBox="0 0 300 404" role="img" aria-label="Health body systems map">
              <path class="body-silhouette" d="${HEALTH_BODY_SILHOUETTE}" />
              ${organsSvg}
            </svg>
          </div>

          <div class="load-legend">
            <span class="legend-item"><span class="legend-swatch load-fresh"></span>0%</span>
            <span class="legend-item"><span class="legend-swatch load-light"></span>1–49%</span>
            <span class="legend-item"><span class="legend-swatch load-medium"></span>50–99%</span>
            <span class="legend-item"><span class="legend-swatch load-high"></span>100%</span>
          </div>
        </div>

        <div class="muscle-detail-col">
          <div class="muscle-detail-card">
            <div class="muscle-detail-head">
              <div>
                <div class="muscle-region-label">${escapeHtml(active.region)}</div>
                <h2 class="muscle-detail-title">${escapeHtml(active.label)}</h2>
              </div>
              <span class="load-pill load-pill-${band.level}">${escapeHtml(band.label)}</span>
            </div>

            <div class="muscle-load-meter">
              <div class="muscle-load-row">
                <span class="muscle-load-pct">${active.todayTotal} ${escapeHtml(active.unit)}</span>
                <span class="muscle-recovery-note">Goal: ${active.goal} ${escapeHtml(active.unit)}</span>
              </div>
              <div class="progress-track progress-track-lg">
                <div class="progress-fill progress-fill-${band.level}" style="width: ${active.pct}%"></div>
              </div>
            </div>

            <button type="button" class="btn btn-primary muscle-log-btn" id="logHealthOrganBtn">
              + Log ${escapeHtml(active.label)}
            </button>

            <div class="muscle-sessions-section">
              <div class="muscle-sessions-title">Recent ${escapeHtml(active.label)} Logs</div>
              <div class="muscle-sessions-list" id="healthSessionsList"></div>
            </div>
          </div>

          <div class="muscle-quick-card">
            <div class="muscle-quick-title">Body Systems</div>
            <div class="muscle-quick-list">
              ${HEALTH_ORGAN_ORDER.map((k) => {
                const item = states[k];
                const b = getLevelBand(item.pct);
                return `
                  <button type="button" class="muscle-quick-chip ${k === this.selectedKey ? 'is-active' : ''}" data-organ-chip="${k}">
                    <span class="legend-swatch load-${b.level}"></span>
                    <span>${escapeHtml(item.label)}</span>
                    <span class="muscle-quick-pct">${item.pct}%</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const listEl = this.container.querySelector('#healthSessionsList');
    if (!active.sessions.length) {
      listEl.innerHTML = `<div class="muscle-sessions-empty">No ${escapeHtml(active.label.toLowerCase())} entries logged yet.</div>`;
    } else {
      for (const entry of active.sessions.slice(0, 4)) {
        const row = document.createElement('div');
        row.className = 'muscle-session-row';
        row.innerHTML = `
          <div class="muscle-session-info">
            <div class="muscle-session-name">${escapeHtml(entry.title)}</div>
            <div class="muscle-session-sub">${escapeHtml(entry.value)} ${escapeHtml(entry.unit)}${entry.loggedAt ? ` · ${escapeHtml(formatTime(entry.loggedAt))}` : ''}</div>
          </div>
          <div class="muscle-session-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-h-edit>Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-xs" data-h-del>Delete</button>
          </div>
        `;
        row.querySelector('[data-h-edit]').addEventListener('click', () => this.onEditEntry(entry));
        row.querySelector('[data-h-del]').addEventListener('click', () => this.onDeleteEntry(entry));
        listEl.appendChild(row);
      }
    }

    const selectOrgan = (k) => {
      if (!HEALTH_ORGANS[k]) return;
      this.selectedKey = k;
      this.onSelectFilter({ pillar: 'health', category: k });
      this.render(this.entries);
      const card = this.container.querySelector('.muscle-detail-card');
      if (card) {
        card.classList.remove('is-switched');
        void card.offsetWidth;
        card.classList.add('is-switched');
      }
    };

    this.container.querySelectorAll('[data-organ]').forEach((el) => {
      el.addEventListener('click', () => selectOrgan(el.dataset.organ));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectOrgan(el.dataset.organ);
        }
      });
    });

    this.container.querySelectorAll('[data-organ-chip]').forEach((btn) => {
      btn.addEventListener('click', () => selectOrgan(btn.dataset.organChip));
    });

    const logBtn = this.container.querySelector('#logHealthOrganBtn');
    if (logBtn) {
      logBtn.addEventListener('click', () => this.onLogItem(HEALTH_ORGANS[this.selectedKey]));
    }
  }
}

// ============================================================================
// 2. NUTRITION — INTERACTIVE DAILY MACRO PLATE
// ============================================================================
export const NUTRITION_MACROS = {
  protein: {
    key: 'protein',
    label: 'Protein',
    region: 'Macronutrient',
    goal: 130,
    unit: 'g',
    keywords: ['protein', 'chicken', 'egg', 'salmon', 'beef', 'tuna', 'yogurt', 'whey', 'tofu', 'turkey', 'steak', 'белок', 'куриц', 'яйц', 'творог'],
  },
  carbs: {
    key: 'carbs',
    label: 'Carbs',
    region: 'Macronutrient',
    goal: 240,
    unit: 'g',
    keywords: ['carb', 'rice', 'oat', 'pasta', 'bread', 'banana', 'potato', 'apple', 'berry', 'buckwheat', 'углевод', 'рис', 'овсян', 'гречк', 'хлеб'],
  },
  fats: {
    key: 'fats',
    label: 'Fats',
    region: 'Macronutrient',
    goal: 70,
    unit: 'g',
    keywords: ['fat', 'avocado', 'almond', 'nut', 'olive', 'peanut', 'butter', 'cheese', 'seed', 'жир', 'авокад', 'орех', 'масл'],
  },
};

export const NUTRITION_MACRO_ORDER = ['protein', 'carbs', 'fats'];

export const NUTRITION_PRESETS = [
  // Protein
  { id: 'n_chicken', name: 'Chicken Breast', group: 'protein', category: 'meal', meta: '31g protein', defaultGrams: 31, defaultKcal: 165, icon: 'protein' },
  { id: 'n_eggs', name: '3 Boiled Eggs', group: 'protein', category: 'meal', meta: '18g protein', defaultGrams: 18, defaultKcal: 215, icon: 'protein' },
  { id: 'n_salmon', name: 'Grilled Salmon', group: 'protein', category: 'meal', meta: '26g protein', defaultGrams: 26, defaultKcal: 280, icon: 'protein' },
  { id: 'n_yogurt', name: 'Greek Yogurt', group: 'protein', category: 'snack', meta: '17g protein', defaultGrams: 17, defaultKcal: 120, icon: 'protein' },
  { id: 'n_shake', name: 'Protein Shake', group: 'protein', category: 'supplement', meta: '25g protein', defaultGrams: 25, defaultKcal: 130, icon: 'cup' },
  { id: 'n_cottage', name: 'Cottage Cheese', group: 'protein', category: 'snack', meta: '22g protein', defaultGrams: 22, defaultKcal: 160, icon: 'protein' },
  // Carbs
  { id: 'n_oats', name: 'Oatmeal Bowl', group: 'carbs', category: 'meal', meta: '45g carbs', defaultGrams: 45, defaultKcal: 260, icon: 'carbs' },
  { id: 'n_rice', name: 'Rice Bowl', group: 'carbs', category: 'meal', meta: '52g carbs', defaultGrams: 52, defaultKcal: 240, icon: 'carbs' },
  { id: 'n_pasta', name: 'Wholegrain Pasta', group: 'carbs', category: 'meal', meta: '55g carbs', defaultGrams: 55, defaultKcal: 290, icon: 'carbs' },
  { id: 'n_buckwheat', name: 'Buckwheat', group: 'carbs', category: 'meal', meta: '42g carbs', defaultGrams: 42, defaultKcal: 210, icon: 'carbs' },
  { id: 'n_banana', name: 'Banana', group: 'carbs', category: 'snack', meta: '27g carbs', defaultGrams: 27, defaultKcal: 105, icon: 'carbs' },
  { id: 'n_toast', name: 'Sourdough Toast', group: 'carbs', category: 'snack', meta: '32g carbs', defaultGrams: 32, defaultKcal: 170, icon: 'carbs' },
  // Fats
  { id: 'n_avocado', name: 'Half Avocado', group: 'fats', category: 'snack', meta: '15g fats', defaultGrams: 15, defaultKcal: 160, icon: 'fats' },
  { id: 'n_almonds', name: 'Almonds Handful', group: 'fats', category: 'snack', meta: '14g fats', defaultGrams: 14, defaultKcal: 170, icon: 'fats' },
  { id: 'n_olive_oil', name: 'Olive Oil (1 tbsp)', group: 'fats', category: 'meal', meta: '14g fats', defaultGrams: 14, defaultKcal: 120, icon: 'fats' },
  { id: 'n_peanut', name: 'Peanut Butter', group: 'fats', category: 'snack', meta: '16g fats', defaultGrams: 16, defaultKcal: 190, icon: 'fats' },
  { id: 'n_cheese', name: 'Cheddar Cheese', group: 'fats', category: 'snack', meta: '10g fats', defaultGrams: 10, defaultKcal: 120, icon: 'fats' },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function buildPlateWedgePath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p3 = polarToCartesian(cx, cy, rInner, startDeg);
  const p4 = polarToCartesian(cx, cy, rInner, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 0 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    `L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 1 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}`,
    'Z',
  ].join(' ');
}

const PLATE_WEDGES = {
  carbs: { start: 195, end: 356, labelAngle: 275, short: 'Carbs' },
  protein: { start: 4, end: 126, labelAngle: 65, short: 'Protein' },
  fats: { start: 134, end: 187, labelAngle: 160, short: 'Fats' },
};

function detectMacroForEntry(entry) {
  const note = String(entry.note || '').toLowerCase();
  if (note.includes('macro: protein')) return 'protein';
  if (note.includes('macro: carbs')) return 'carbs';
  if (note.includes('macro: fats')) return 'fats';

  const text = `${entry.title || ''} ${note}`.toLowerCase();
  for (const key of NUTRITION_MACRO_ORDER) {
    if (NUTRITION_MACROS[key].keywords.some((kw) => text.includes(kw))) return key;
  }
  return 'carbs';
}

function computeNutritionStates(entries) {
  const now = Date.now();
  const map = {};
  for (const key of NUTRITION_MACRO_ORDER) {
    map[key] = {
      ...NUTRITION_MACROS[key],
      todayGrams: 0,
      pct: 0,
      sessions: [],
    };
  }

  for (const entry of entries || []) {
    if (entry.pillar && entry.pillar !== 'nutrition') continue;
    const key = detectMacroForEntry(entry);
    const target = map[key];
    target.sessions.push(entry);

    const isToday = !entry.loggedAt || isSameLocalDay(entry.loggedAt, now);
    if (isToday) {
      const unit = String(entry.unit || '').toLowerCase();
      const val = Number(entry.value) || 0;
      if (unit === 'g' || unit === 'grams') {
        target.todayGrams += val;
      } else {
        const gMatch = String(entry.note || '').match(/(\d+(?:\.\d+)?)\s*g/i);
        if (gMatch) target.todayGrams += Number(gMatch[1]) || 0;
        else if (unit === 'kcal') target.todayGrams += Math.round(val / (key === 'fats' ? 9 : 4));
      }
    }
  }

  for (const key of NUTRITION_MACRO_ORDER) {
    const item = map[key];
    item.todayGrams = Math.round(item.todayGrams);
    item.pct = Math.min(100, Math.round((item.todayGrams / item.goal) * 100));
    item.sessions.sort((a, b) => (new Date(b.loggedAt || 0).getTime()) - (new Date(a.loggedAt || 0).getTime()));
  }

  return map;
}

export class NutritionPlateView {
  constructor(container, { onLogItem, onEditEntry, onDeleteEntry, onSelectFilter }) {
    this.container = container;
    this.onLogItem = onLogItem || (() => {});
    this.onEditEntry = onEditEntry || (() => {});
    this.onDeleteEntry = onDeleteEntry || (() => {});
    this.onSelectFilter = onSelectFilter || (() => {});
    this.selectedKey = 'protein';
    this.entries = [];
  }

  render(entries) {
    this.entries = Array.isArray(entries) ? entries : [];
    const states = computeNutritionStates(this.entries);
    const active = states[this.selectedKey] || states.protein;
    const band = getLevelBand(active.pct);
    const totalGrams = NUTRITION_MACRO_ORDER.reduce((sum, k) => sum + states[k].todayGrams, 0);

    const orderedKeys = NUTRITION_MACRO_ORDER.filter((k) => k !== this.selectedKey);
    orderedKeys.push(this.selectedKey);

    const wedgesSvg = orderedKeys
      .map((key) => {
        const w = PLATE_WEDGES[key];
        const b = getLevelBand(states[key].pct).level;
        const sel = key === this.selectedKey ? ' is-selected' : '';
        const d = buildPlateWedgePath(160, 160, 46, 118, w.start, w.end);
        const pt = polarToCartesian(160, 160, 84, w.labelAngle);
        const textClass = b === 'high' || b === 'medium' ? 'plate-wedge-label is-light' : 'plate-wedge-label';
        return `
          <g class="muscle-group load-${b}${sel}" data-macro="${key}" tabindex="0" role="button" aria-label="${escapeHtml(states[key].label)}">
            <path d="${d}" />
            <text x="${pt.x.toFixed(1)}" y="${(pt.y - 4).toFixed(1)}" class="${textClass}" text-anchor="middle">${escapeHtml(w.short)}</text>
            <text x="${pt.x.toFixed(1)}" y="${(pt.y + 12).toFixed(1)}" class="${textClass} plate-wedge-val" text-anchor="middle">${states[key].todayGrams}g</text>
          </g>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="fitness-body-grid">
        <div class="body-map-card">
          <div class="body-map-top">
            <h2 class="body-map-heading">Daily Plate</h2>
          </div>

          <div class="body-svg-stage">
            <svg class="plate-svg" viewBox="0 0 320 320" role="img" aria-label="Daily macronutrient plate">
              <circle cx="160" cy="160" r="144" class="plate-outer-rim" />
              <circle cx="160" cy="160" r="127" class="plate-inner-rim" />
              ${wedgesSvg}
              <circle cx="160" cy="160" r="38" class="plate-center-hub" />
              <text x="160" y="158" class="plate-center-num" text-anchor="middle">${totalGrams}g</text>
              <text x="160" y="173" class="plate-center-sub" text-anchor="middle">TODAY</text>
            </svg>
          </div>

          <div class="load-legend">
            <span class="legend-item"><span class="legend-swatch load-fresh"></span>0%</span>
            <span class="legend-item"><span class="legend-swatch load-light"></span>1–49%</span>
            <span class="legend-item"><span class="legend-swatch load-medium"></span>50–99%</span>
            <span class="legend-item"><span class="legend-swatch load-high"></span>100%</span>
          </div>
        </div>

        <div class="muscle-detail-col">
          <div class="muscle-detail-card">
            <div class="muscle-detail-head">
              <div>
                <div class="muscle-region-label">${escapeHtml(active.region)}</div>
                <h2 class="muscle-detail-title">${escapeHtml(active.label)}</h2>
              </div>
              <span class="load-pill load-pill-${band.level}">${escapeHtml(band.label)}</span>
            </div>

            <div class="muscle-load-meter">
              <div class="muscle-load-row">
                <span class="muscle-load-pct">${active.todayGrams} g</span>
                <span class="muscle-recovery-note">Goal: ${active.goal} g</span>
              </div>
              <div class="progress-track progress-track-lg">
                <div class="progress-fill progress-fill-${band.level}" style="width: ${active.pct}%"></div>
              </div>
            </div>

            <button type="button" class="btn btn-primary muscle-log-btn" id="logMacroBtn">
              + Log ${escapeHtml(active.label)}
            </button>

            <div class="muscle-sessions-section">
              <div class="muscle-sessions-title">Recent ${escapeHtml(active.label)} Logs</div>
              <div class="muscle-sessions-list" id="macroSessionsList"></div>
            </div>
          </div>

          <div class="muscle-quick-card">
            <div class="muscle-quick-title">Macros</div>
            <div class="muscle-quick-list">
              ${NUTRITION_MACRO_ORDER.map((k) => {
                const item = states[k];
                const b = getLevelBand(item.pct);
                return `
                  <button type="button" class="muscle-quick-chip ${k === this.selectedKey ? 'is-active' : ''}" data-macro-chip="${k}">
                    <span class="legend-swatch load-${b.level}"></span>
                    <span>${escapeHtml(item.label)}</span>
                    <span class="muscle-quick-pct">${item.todayGrams} g</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const listEl = this.container.querySelector('#macroSessionsList');
    if (!active.sessions.length) {
      listEl.innerHTML = `<div class="muscle-sessions-empty">No ${escapeHtml(active.label.toLowerCase())} entries logged yet.</div>`;
    } else {
      for (const entry of active.sessions.slice(0, 4)) {
        const row = document.createElement('div');
        row.className = 'muscle-session-row';
        row.innerHTML = `
          <div class="muscle-session-info">
            <div class="muscle-session-name">${escapeHtml(entry.title)}</div>
            <div class="muscle-session-sub">${escapeHtml(entry.value)} ${escapeHtml(entry.unit)}${entry.loggedAt ? ` · ${escapeHtml(formatTime(entry.loggedAt))}` : ''}</div>
          </div>
          <div class="muscle-session-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-n-edit>Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-xs" data-n-del>Delete</button>
          </div>
        `;
        row.querySelector('[data-n-edit]').addEventListener('click', () => this.onEditEntry(entry));
        row.querySelector('[data-n-del]').addEventListener('click', () => this.onDeleteEntry(entry));
        listEl.appendChild(row);
      }
    }

    const selectMacro = (k) => {
      if (!NUTRITION_MACROS[k]) return;
      this.selectedKey = k;
      this.onSelectFilter({ pillar: 'nutrition', search: k });
      this.render(this.entries);
      const card = this.container.querySelector('.muscle-detail-card');
      if (card) {
        card.classList.remove('is-switched');
        void card.offsetWidth;
        card.classList.add('is-switched');
      }
    };

    this.container.querySelectorAll('[data-macro]').forEach((el) => {
      el.addEventListener('click', () => selectMacro(el.dataset.macro));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectMacro(el.dataset.macro);
        }
      });
    });

    this.container.querySelectorAll('[data-macro-chip]').forEach((btn) => {
      btn.addEventListener('click', () => selectMacro(btn.dataset.macroChip));
    });

    const logBtn = this.container.querySelector('#logMacroBtn');
    if (logBtn) {
      logBtn.addEventListener('click', () => this.onLogItem(NUTRITION_MACROS[this.selectedKey]));
    }
  }
}

// ============================================================================
// 3. LEARNING — INTERACTIVE 7-DAY STUDY GROWTH CHART
// ============================================================================
export const LEARNING_PRESETS = [
  { id: 'l_deep_work', name: 'Deep Work Block', group: 'deep_work', category: 'deep_work', meta: 'Deep Work', defaultMinutes: 60, icon: 'focus' },
  { id: 'l_coding', name: 'Coding Practice', group: 'practice', category: 'practice', meta: 'Practice', defaultMinutes: 45, icon: 'code' },
  { id: 'l_lecture', name: 'Lecture Review', group: 'study', category: 'study', meta: 'Study', defaultMinutes: 40, icon: 'notes' },
  { id: 'l_reading', name: 'Textbook Reading', group: 'reading', category: 'reading', meta: 'Reading', defaultMinutes: 30, icon: 'book' },
  { id: 'l_problems', name: 'Problem Solving', group: 'practice', category: 'practice', meta: 'Practice', defaultMinutes: 45, icon: 'code' },
  { id: 'l_flashcards', name: 'Flashcards & Recall', group: 'study', category: 'study', meta: 'Study', defaultMinutes: 20, icon: 'notes' },
  { id: 'l_language', name: 'Language Practice', group: 'practice', category: 'practice', meta: 'Practice', defaultMinutes: 25, icon: 'book' },
  { id: 'l_paper', name: 'Article / Paper', group: 'reading', category: 'reading', meta: 'Reading', defaultMinutes: 35, icon: 'book' },
  { id: 'l_exam', name: 'Exam Prep', group: 'study', category: 'study', meta: 'Study', defaultMinutes: 60, icon: 'focus' },
  { id: 'l_project', name: 'Project Build', group: 'deep_work', category: 'deep_work', meta: 'Deep Work', defaultMinutes: 50, icon: 'code' },
];

const DAILY_STUDY_GOAL = 60;

function buildLast7Days(entries) {
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const shortDay = offset === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const fullLabel = offset === 0
      ? 'Today'
      : offset === 1
        ? 'Yesterday'
        : d.toLocaleDateString('en-US', { weekday: 'long' });
    const dateSub = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    days.push({
      key,
      date: d,
      shortDay,
      fullLabel,
      dateSub,
      minutes: 0,
      sessions: [],
    });
  }

  for (const entry of entries || []) {
    if (entry.pillar && entry.pillar !== 'learning') continue;
    const ts = entry.loggedAt ? new Date(entry.loggedAt) : new Date();
    const match = days.find((day) => isSameLocalDay(day.date, ts));
    if (!match) continue;

    match.sessions.push(entry);
    const val = Number(entry.value) || 0;
    const u = String(entry.unit || '').toLowerCase();
    if (u === 'min' || u === 'minutes') match.minutes += val;
    else if (u === 'hr' || u === 'hrs' || u === 'hours') match.minutes += Math.round(val * 60);
    else match.minutes += val;
  }

  for (const day of days) {
    day.minutes = Math.round(day.minutes);
    day.pct = Math.min(100, Math.round((day.minutes / DAILY_STUDY_GOAL) * 100));
    day.sessions.sort((a, b) => (new Date(b.loggedAt || 0).getTime()) - (new Date(a.loggedAt || 0).getTime()));
  }

  return days;
}

export class LearningTrendView {
  constructor(container, { onLogItem, onEditEntry, onDeleteEntry, onSelectFilter }) {
    this.container = container;
    this.onLogItem = onLogItem || (() => {});
    this.onEditEntry = onEditEntry || (() => {});
    this.onDeleteEntry = onDeleteEntry || (() => {});
    this.onSelectFilter = onSelectFilter || (() => {});
    this.selectedIndex = 6; // Today
    this.entries = [];
  }

  render(entries) {
    this.entries = Array.isArray(entries) ? entries : [];
    const days = buildLast7Days(this.entries);
    const active = days[this.selectedIndex] || days[6];
    const prev = this.selectedIndex > 0 ? days[this.selectedIndex - 1] : null;
    const band = getLevelBand(active.pct);

    const delta = prev ? active.minutes - prev.minutes : 0;
    const trendNote = prev && (active.minutes > 0 || prev.minutes > 0)
      ? (delta > 0 ? `+${delta} min vs ${prev.shortDay}` : delta < 0 ? `${delta} min vs ${prev.shortDay}` : `Same as ${prev.shortDay}`)
      : `Goal: ${DAILY_STUDY_GOAL} min`;

    // Build 7-day SVG chart (viewBox 0 0 340 248)
    const maxVal = Math.max(DAILY_STUDY_GOAL, ...days.map((d) => d.minutes), 60);
    const chartLeft = 28;
    const chartRight = 316;
    const chartTop = 26;
    const chartBottom = 204;
    const chartHeight = chartBottom - chartTop;
    const stepX = (chartRight - chartLeft) / (days.length - 1);

    const points = days.map((d, i) => {
      const x = chartLeft + i * stepX;
      const y = chartBottom - (d.minutes / maxVal) * chartHeight;
      return { x, y, d, i };
    });

    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartBottom} L ${points[0].x.toFixed(1)} ${chartBottom} Z`;

    const gridLines = [0, 0.5, 1].map((ratio) => {
      const y = chartBottom - ratio * chartHeight;
      const val = Math.round(maxVal * ratio);
      return `
        <line x1="${chartLeft - 6}" y1="${y.toFixed(1)}" x2="${chartRight + 6}" y2="${y.toFixed(1)}" class="trend-grid-line" />
        <text x="${chartLeft - 10}" y="${(y + 4).toFixed(1)}" class="trend-axis-label" text-anchor="end">${val}</text>
      `;
    }).join('');

    const colsSvg = points
      .map((p) => {
        const sel = p.i === this.selectedIndex ? ' is-selected' : '';
        const b = getLevelBand(p.d.pct).level;
        const barH = Math.max(6, chartBottom - p.y);
        const barY = chartBottom - barH;
        return `
          <g class="trend-day-group load-${b}${sel}" data-day-idx="${p.i}" tabindex="0" role="button" aria-label="${escapeHtml(p.d.fullLabel)}: ${p.d.minutes} min">
            <rect x="${(p.x - 16).toFixed(1)}" y="${chartTop}" width="32" height="${chartHeight + 24}" fill="transparent" />
            <rect x="${(p.x - 10).toFixed(1)}" y="${barY.toFixed(1)}" width="20" height="${barH.toFixed(1)}" rx="6" class="trend-bar" />
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.i === this.selectedIndex ? '6.5' : '5'}" class="trend-dot" />
            <text x="${p.x.toFixed(1)}" y="${chartBottom + 20}" class="trend-day-label" text-anchor="middle">${escapeHtml(p.d.shortDay === 'Today' ? 'Now' : p.d.shortDay)}</text>
          </g>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="fitness-body-grid">
        <div class="body-map-card">
          <div class="body-map-top">
            <h2 class="body-map-heading">Study Trend</h2>
          </div>

          <div class="body-svg-stage trend-svg-stage">
            <svg class="trend-svg" viewBox="0 0 340 240" role="img" aria-label="7-day study growth chart">
              ${gridLines}
              <path d="${areaPath}" class="trend-area" />
              <path d="${linePath}" class="trend-line" />
              ${colsSvg}
            </svg>
          </div>

          <div class="load-legend">
            <span class="legend-item"><span class="legend-swatch load-fresh"></span>0 min</span>
            <span class="legend-item"><span class="legend-swatch load-light"></span>1–29 min</span>
            <span class="legend-item"><span class="legend-swatch load-medium"></span>30–59 min</span>
            <span class="legend-item"><span class="legend-swatch load-high"></span>60+ min</span>
          </div>
        </div>

        <div class="muscle-detail-col">
          <div class="muscle-detail-card">
            <div class="muscle-detail-head">
              <div>
                <div class="muscle-region-label">${escapeHtml(active.dateSub)}</div>
                <h2 class="muscle-detail-title">${escapeHtml(active.fullLabel)}</h2>
              </div>
              <span class="load-pill load-pill-${band.level}">${escapeHtml(band.label)}</span>
            </div>

            <div class="muscle-load-meter">
              <div class="muscle-load-row">
                <span class="muscle-load-pct">${active.minutes} min</span>
                <span class="muscle-recovery-note">${escapeHtml(trendNote)}</span>
              </div>
              <div class="progress-track progress-track-lg">
                <div class="progress-fill progress-fill-${band.level}" style="width: ${active.pct}%"></div>
              </div>
            </div>

            <button type="button" class="btn btn-primary muscle-log-btn" id="logStudyBtn">
              + Log Study Session
            </button>

            <div class="muscle-sessions-section">
              <div class="muscle-sessions-title">${escapeHtml(active.fullLabel)} Sessions</div>
              <div class="muscle-sessions-list" id="studySessionsList"></div>
            </div>
          </div>

          <div class="muscle-quick-card">
            <div class="muscle-quick-title">Last 7 Days</div>
            <div class="muscle-quick-list">
              ${days.map((d, i) => {
                const b = getLevelBand(d.pct);
                return `
                  <button type="button" class="muscle-quick-chip ${i === this.selectedIndex ? 'is-active' : ''}" data-day-chip="${i}">
                    <span class="legend-swatch load-${b.level}"></span>
                    <span>${escapeHtml(d.shortDay)}</span>
                    <span class="muscle-quick-pct">${d.minutes}m</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const listEl = this.container.querySelector('#studySessionsList');
    if (!active.sessions.length) {
      listEl.innerHTML = `<div class="muscle-sessions-empty">No study sessions logged for ${escapeHtml(active.fullLabel.toLowerCase())}.</div>`;
    } else {
      for (const entry of active.sessions.slice(0, 4)) {
        const row = document.createElement('div');
        row.className = 'muscle-session-row';
        row.innerHTML = `
          <div class="muscle-session-info">
            <div class="muscle-session-name">${escapeHtml(entry.title)}</div>
            <div class="muscle-session-sub">${escapeHtml(entry.value)} ${escapeHtml(entry.unit)}${entry.loggedAt ? ` · ${escapeHtml(formatTime(entry.loggedAt))}` : ''}</div>
          </div>
          <div class="muscle-session-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-l-edit>Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-xs" data-l-del>Delete</button>
          </div>
        `;
        row.querySelector('[data-l-edit]').addEventListener('click', () => this.onEditEntry(entry));
        row.querySelector('[data-l-del]').addEventListener('click', () => this.onDeleteEntry(entry));
        listEl.appendChild(row);
      }
    }

    const selectDay = (idx) => {
      const n = Number(idx);
      if (Number.isNaN(n) || n < 0 || n >= days.length) return;
      this.selectedIndex = n;
      const selectedDay = days[n];
      if (selectedDay) {
        this.onSelectFilter({ pillar: 'learning', search: selectedDay.fullLabel || selectedDay.label || '' });
      }
      this.render(this.entries);
      const card = this.container.querySelector('.muscle-detail-card');
      if (card) {
        card.classList.remove('is-switched');
        void card.offsetWidth;
        card.classList.add('is-switched');
      }
    };

    this.container.querySelectorAll('[data-day-idx]').forEach((el) => {
      el.addEventListener('click', () => selectDay(el.dataset.dayIdx));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectDay(el.dataset.dayIdx);
        }
      });
    });

    this.container.querySelectorAll('[data-day-chip]').forEach((btn) => {
      btn.addEventListener('click', () => selectDay(btn.dataset.dayChip));
    });

    const logBtn = this.container.querySelector('#logStudyBtn');
    if (logBtn) {
      logBtn.addEventListener('click', () => this.onLogItem(active));
    }
  }
}
