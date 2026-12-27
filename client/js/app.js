import {
  PILLARS,
  PILLAR_ORDER,
  getApiBase,
  setApiBase,
  formatCategory,
  formatTime,
} from './config.js';
import {
  ApiError,
  listEntries,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry,
} from './api.js';
import { Mascot3D } from './mascot3d.js';
import { SensaChat } from './chat.js';
import { FitnessMuscleView, EXERCISES, EXERCISE_ICONS, MUSCLES } from './fitnessMap.js';
import {
  HealthBodyView,
  NutritionPlateView,
  LearningTrendView,
  HEALTH_ORGANS,
  HEALTH_PRESETS,
  NUTRITION_MACROS,
  NUTRITION_PRESETS,
  LEARNING_PRESETS,
  PILLAR_ICONS,
} from './pillarViews.js';

const ALL_LOGS_META = {
  key: 'all',
  label: 'All Logs',
  description: 'Every entry across Health, Fitness, Nutrition, and Learning in one timeline.',
  iconSvg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>`,
};

const VALID_ROUTES = new Set(['home', 'all', ...PILLAR_ORDER]);

const state = {
  route: 'home',
  allEntries: [],
  viewEntries: [],
  activeCategory: '',
  searchQuery: '',
  limit: '',
  lookupEntry: null,
};

const fitnessModalState = {
  active: false,
  mode: 'fitness',
  muscleKey: 'chest',
  filter: 'muscle',
  selectedExerciseId: EXERCISES[0]?.id || '',
  dirtyMetrics: false,
};

let mascot = null;
let chat = null;
const pillarViews = {};
let searchTimer = null;
let flipCleanupTimer = null;
let isDismissingPillar = false;
let dismissPillarTimer = null;

// DOM references
const dom = {
  openSidebarBtn: document.getElementById('openSidebarBtn'),
  sidebarBackdrop: document.getElementById('sidebarBackdrop'),
  sidebar: document.getElementById('sidebar'),
  sidebarBrandBtn: document.getElementById('sidebarBrandBtn'),
  closeSidebarBtn: document.getElementById('closeSidebarBtn'),
  openSettingsBtn: document.getElementById('openSettingsBtn'),
  dockBarWrap: document.getElementById('dockBarWrap'),

  globalAlertWrap: document.getElementById('globalAlertWrap'),
  globalAlertCode: document.getElementById('globalAlertCode'),
  globalAlertMsg: document.getElementById('globalAlertMsg'),
  globalAlertClose: document.getElementById('globalAlertClose'),

  mainContainer: document.getElementById('mainContainer'),
  mainChatWrap: document.getElementById('mainChatWrap'),
  viewPillar: document.getElementById('viewPillar'),
  pullReturnIndicator: document.getElementById('pullReturnIndicator'),
  pullReturnText: document.getElementById('pullReturnText'),

  mascotCanvasWrap: document.getElementById('mascotCanvasWrap'),
  mascotHoverPill: document.getElementById('mascotHoverPill'),
  mascotHoverLabel: document.getElementById('mascotHoverLabel'),

  backToHubBtn: document.getElementById('backToHubBtn'),
  pillarIconBox: document.getElementById('pillarIconBox'),
  pillarTitle: document.getElementById('pillarTitle'),
  pillarDesc: document.getElementById('pillarDesc'),
  pillarAddBtn: document.getElementById('pillarAddBtn'),
  pillarStatsRow: document.getElementById('pillarStatsRow'),
  fitnessBodyWrap: document.getElementById('fitnessBodyWrap'),
  pillarToolbarCard: document.getElementById('pillarToolbarCard'),
  categoryChips: document.getElementById('categoryChips'),
  searchInput: document.getElementById('searchInput'),
  limitSelect: document.getElementById('limitSelect'),
  lookupIdForm: document.getElementById('lookupIdForm'),
  lookupIdInput: document.getElementById('lookupIdInput'),
  lookupResultWrap: document.getElementById('lookupResultWrap'),
  pillarEntriesList: document.getElementById('pillarEntriesList'),

  entryModalBackdrop: document.getElementById('entryModalBackdrop'),
  entryModalTitle: document.getElementById('entryModalTitle'),
  closeEntryModalBtn: document.getElementById('closeEntryModalBtn'),
  entryModalError: document.getElementById('entryModalError'),
  entryModalErrorCode: document.getElementById('entryModalErrorCode'),
  entryModalErrorMsg: document.getElementById('entryModalErrorMsg'),
  entryForm: document.getElementById('entryForm'),
  entryIdField: document.getElementById('entryIdField'),
  fitnessEntryFields: document.getElementById('fitnessEntryFields'),
  standardEntryFields: document.getElementById('standardEntryFields'),
  exerciseFilterBar: document.getElementById('exerciseFilterBar'),
  exerciseFilterMuscle: document.getElementById('exerciseFilterMuscle'),
  exerciseFilterAll: document.getElementById('exerciseFilterAll'),
  exerciseCardsGrid: document.getElementById('exerciseCardsGrid'),
  fitnessMetricsRow: document.getElementById('fitnessMetricsRow'),
  metricGroup2: document.getElementById('metricGroup2'),
  metricLabel1: document.getElementById('metricLabel1'),
  metricLabel2: document.getElementById('metricLabel2'),
  fitnessRepsInput: document.getElementById('fitnessRepsInput'),
  fitnessMinutesInput: document.getElementById('fitnessMinutesInput'),
  entryPillar: document.getElementById('entryPillar'),
  entryCategory: document.getElementById('entryCategory'),
  entryTitle: document.getElementById('entryTitle'),
  entryValue: document.getElementById('entryValue'),
  entryUnit: document.getElementById('entryUnit'),
  entryRating: document.getElementById('entryRating'),
  entryNote: document.getElementById('entryNote'),
  cancelEntryBtn: document.getElementById('cancelEntryBtn'),
  saveEntryBtn: document.getElementById('saveEntryBtn'),

  settingsModalBackdrop: document.getElementById('settingsModalBackdrop'),
  closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
  cancelSettingsBtn: document.getElementById('cancelSettingsBtn'),
  settingsForm: document.getElementById('settingsForm'),
  apiBaseInput: document.getElementById('apiBaseInput'),
  serverStatusDot: document.getElementById('serverStatusDot'),
  serverStatusText: document.getElementById('serverStatusText'),
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function openSidebar() {
  dom.sidebarBackdrop.hidden = false;
  dom.sidebar.hidden = false;
}

function closeSidebar() {
  dom.sidebarBackdrop.hidden = true;
  dom.sidebar.hidden = true;
}

function showGlobalAlert(status, message) {
  dom.globalAlertCode.textContent = status ? String(status) : 'OFFLINE';
  dom.globalAlertMsg.textContent = message;
  dom.globalAlertWrap.hidden = false;
}

function hideGlobalAlert() {
  dom.globalAlertWrap.hidden = true;
}

function showModalError(status, message) {
  dom.entryModalErrorCode.textContent = status ? String(status) : 'ERROR';
  dom.entryModalErrorMsg.textContent = message;
  dom.entryModalError.hidden = false;
}

function hideModalError() {
  dom.entryModalError.hidden = true;
}

function getRouteFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_ROUTES.has(raw) ? raw : 'home';
}

function syncSidebarActiveState() {
  document.querySelectorAll('[data-sidebar-route]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.sidebarRoute === state.route);
  });
}

function getDefaultHoverLabel() {
  if (PILLARS[state.route]) return `${PILLARS[state.route].label} · Click a leaf to switch`;
  if (state.route === 'all') return 'All Logs · Click a leaf to switch';
  return 'Hover or click a leaf';
}

function transitionMascotFlip(applyDomChange) {
  const stage = dom.mascotCanvasWrap;
  const pill = dom.mascotHoverPill;
  if (!stage) {
    applyDomChange();
    return;
  }

  if (flipCleanupTimer) {
    clearTimeout(flipCleanupTimer);
    flipCleanupTimer = null;
  }

  stage.style.transition = 'none';
  stage.style.transform = '';
  if (pill) {
    pill.style.transition = 'none';
    pill.style.transform = '';
  }

  const first = stage.getBoundingClientRect();
  const pillFirst = pill ? pill.getBoundingClientRect() : null;

  applyDomChange();

  const last = stage.getBoundingClientRect();
  const pillLast = pill ? pill.getBoundingClientRect() : null;

  if (!first.width || !last.width) return;

  const dx = (first.left + first.width / 2) - (last.left + last.width / 2);
  const dy = (first.top + first.height / 2) - (last.top + last.height / 2);
  const scale = first.width / last.width;

  stage.style.transition = 'none';
  stage.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;

  if (pill && pillFirst && pillLast) {
    const pillDy = (pillFirst.top + pillFirst.height / 2) - (pillLast.top + pillLast.height / 2);
    pill.style.transition = 'none';
    pill.style.transform = `translate3d(0, ${pillDy}px, 0)`;
  }

  void stage.offsetWidth;

  requestAnimationFrame(() => {
    stage.style.transition = 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)';
    stage.style.transform = 'translate3d(0, 0, 0) scale(1)';

    if (pill) {
      pill.style.transition = 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1)';
      pill.style.transform = 'translate3d(0, 0, 0)';
    }
  });

  flipCleanupTimer = setTimeout(() => {
    stage.style.transition = '';
    stage.style.transform = '';
    if (pill) {
      pill.style.transition = '';
      pill.style.transform = '';
    }
    flipCleanupTimer = null;
  }, 560);
}

function syncCompactLayout({ animate = true } = {}, applyExtraDom = () => {}) {
  const wasCompact = dom.mainContainer.classList.contains('is-compact');
  const willCompact = state.route !== 'home' || Boolean(chat && chat.hasActiveMessages());

  const applyAll = () => {
    applyExtraDom();
    dom.mainContainer.classList.toggle('is-compact', willCompact);
  };

  if (animate && wasCompact !== willCompact) {
    transitionMascotFlip(applyAll);
  } else {
    applyAll();
  }
}

function resetPullIndicator() {
  if (dismissPillarTimer) {
    clearTimeout(dismissPillarTimer);
    dismissPillarTimer = null;
  }
  isDismissingPillar = false;
  dom.viewPillar.classList.remove('is-pulling', 'is-spring-back', 'is-leaving');
  dom.viewPillar.style.transform = '';
  dom.viewPillar.style.opacity = '';
  if (dom.pullReturnIndicator) {
    dom.pullReturnIndicator.classList.remove('is-visible', 'is-ready');
  }
  if (dom.pullReturnText) {
    dom.pullReturnText.textContent = 'Pull down to return to Sensa';
  }
}

function dismissPillarToHome() {
  if (state.route === 'home' || isDismissingPillar) return;
  isDismissingPillar = true;
  if (dom.pullReturnIndicator) {
    dom.pullReturnIndicator.classList.remove('is-visible', 'is-ready');
  }
  dom.viewPillar.classList.remove('is-entering', 'is-pulling', 'is-spring-back');
  dom.viewPillar.classList.add('is-leaving');

  dismissPillarTimer = setTimeout(() => {
    dismissPillarTimer = null;
    isDismissingPillar = false;
    dom.viewPillar.classList.remove('is-leaving');
    dom.viewPillar.style.transform = '';
    dom.viewPillar.style.opacity = '';
    navigate('home', { animate: true });
  }, 190);
}

function triggerPillarEntrance() {
  resetPullIndicator();
  dom.viewPillar.classList.remove('is-entering');
  void dom.viewPillar.offsetWidth;
  dom.viewPillar.classList.add('is-entering');
}

function navigate(route, { updateHash = true, animate = true } = {}) {
  resetPullIndicator();
  const next = VALID_ROUTES.has(route) ? route : 'home';
  state.route = next;
  state.activeCategory = '';
  state.searchQuery = '';
  state.limit = '';
  state.lookupEntry = null;

  dom.searchInput.value = '';
  dom.limitSelect.value = '';
  dom.lookupIdInput.value = '';
  renderLookupResult();
  syncSidebarActiveState();

  if (updateHash && window.location.hash !== `#${next}`) {
    window.location.hash = `#${next}`;
  }

  if (window.scrollY > 0) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  if (next === 'home') {
    syncCompactLayout({ animate }, () => {
      dom.viewPillar.hidden = true;
      dom.viewPillar.classList.remove('is-entering');
      dom.dockBarWrap.hidden = false;
      dom.mainChatWrap.hidden = !(chat && chat.hasActiveMessages());
      dom.mascotHoverPill.classList.remove('is-highlighted');
      dom.mascotHoverLabel.textContent = getDefaultHoverLabel();
    });
    if (mascot) mascot.setActive(true);
    refreshAllEntries();
  } else {
    const activeVisualView = pillarViews[next] || null;
    const isVisualPillar = Boolean(activeVisualView);
    renderPillarChrome();

    state.viewEntries = state.allEntries.length
      ? (PILLARS[next] ? state.allEntries.filter((e) => e.pillar === next) : [...state.allEntries])
      : [];
    if (!isVisualPillar) renderPillarStats();

    if (isVisualPillar) {
      activeVisualView.render(state.viewEntries);
    } else if (state.allEntries.length) {
      renderEntriesList(dom.pillarEntriesList, state.viewEntries);
    }

    syncCompactLayout({ animate }, () => {
      dom.mainChatWrap.hidden = true;
      dom.dockBarWrap.hidden = true;
      dom.viewPillar.hidden = false;
      dom.pillarAddBtn.hidden = isVisualPillar;
      dom.pillarStatsRow.hidden = isVisualPillar;
      dom.fitnessBodyWrap.hidden = !isVisualPillar;
      dom.pillarToolbarCard.hidden = isVisualPillar;
      dom.pillarEntriesList.hidden = isVisualPillar;
      if (isVisualPillar) dom.lookupResultWrap.hidden = true;
      dom.mascotHoverPill.classList.remove('is-highlighted');
      dom.mascotHoverLabel.textContent = getDefaultHoverLabel();
    });
    triggerPillarEntrance();
    if (mascot) mascot.setActive(true);
    refreshPillarEntries();
  }
}

async function refreshAllEntries() {
  try {
    const entries = await listEntries();
    state.allEntries = entries;
    hideGlobalAlert();
  } catch (err) {
    state.allEntries = [];
    if (err instanceof ApiError) {
      showGlobalAlert(err.status, err.message);
    } else {
      showGlobalAlert(0, err.message || 'Failed to load entries.');
    }
  }
}

async function refreshPillarEntries() {
  const filters = {};
  if (PILLARS[state.route]) filters.pillar = state.route;
  if (state.activeCategory) filters.category = state.activeCategory;
  if (state.searchQuery.trim()) filters.search = state.searchQuery.trim();
  if (state.limit) filters.limit = state.limit;

  try {
    const entries = await listEntries(filters);
    state.viewEntries = entries;
    hideGlobalAlert();
  } catch (err) {
    state.viewEntries = [];
    if (err instanceof ApiError) {
      showGlobalAlert(err.status, err.message);
    } else {
      showGlobalAlert(0, err.message || 'Failed to load entries.');
    }
  }

  const activeVisualView = pillarViews[state.route];
  if (activeVisualView) {
    activeVisualView.render(state.viewEntries);
  } else {
    renderPillarStats();
    renderEntriesList(dom.pillarEntriesList, state.viewEntries);
  }
}

function renderPillarChrome() {
  const meta = PILLARS[state.route] || ALL_LOGS_META;
  dom.pillarIconBox.innerHTML = meta.iconSvg;
  dom.pillarTitle.textContent = meta.label;
  dom.pillarDesc.textContent = meta.description;

  dom.categoryChips.innerHTML = '';
  const allChip = document.createElement('button');
  allChip.type = 'button';
  allChip.className = `chip ${state.activeCategory === '' ? 'is-active' : ''}`;
  allChip.textContent = 'All categories';
  allChip.addEventListener('click', () => {
    state.activeCategory = '';
    renderPillarChrome();
    refreshPillarEntries();
  });
  dom.categoryChips.appendChild(allChip);

  const categories = PILLARS[state.route]
    ? PILLARS[state.route].categories
    : PILLAR_ORDER.flatMap((p) => PILLARS[p].categories);

  for (const cat of categories) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = `chip ${state.activeCategory === cat ? 'is-active' : ''}`;
    chip.textContent = formatCategory(cat);
    chip.addEventListener('click', () => {
      state.activeCategory = state.activeCategory === cat ? '' : cat;
      renderPillarChrome();
      refreshPillarEntries();
    });
    dom.categoryChips.appendChild(chip);
  }
}

function computeAverageRating(entries) {
  const rated = entries
    .map((e) => Number(e.rating))
    .filter((n) => !Number.isNaN(n) && n > 0);
  if (!rated.length) return '—';
  const avg = rated.reduce((a, b) => a + b, 0) / rated.length;
  return `${avg.toFixed(1)} / 5`;
}

function renderPillarStats() {
  const entries = state.viewEntries;
  const avgRating = computeAverageRating(entries);
  const cards = [];

  if (state.route === 'health') {
    const hydrationMl = entries
      .filter((e) => e.category === 'hydration')
      .reduce((sum, e) => {
        const u = String(e.unit || '').toLowerCase();
        const v = Number(e.value) || 0;
        if (u === 'ml') return sum + v;
        if (u === 'l') return sum + v * 1000;
        return sum;
      }, 0);
    const pct = Math.min(100, Math.round((hydrationMl / 2000) * 100));
    cards.push({
      label: 'Hydration Logged',
      value: `${hydrationMl} ml`,
      sub: `${pct}% of 2000 ml daily goal`,
      progress: pct,
    });
    cards.push({
      label: 'Health Entries',
      value: String(entries.length),
      sub: state.activeCategory ? `Filtered by ${formatCategory(state.activeCategory)}` : 'All health categories',
    });
    cards.push({
      label: 'Average Rating',
      value: avgRating,
      sub: 'Self-reported check-in score',
    });
  } else if (state.route === 'fitness') {
    const totalMin = entries
      .filter((e) => ['min', 'minutes'].includes(String(e.unit || '').toLowerCase()))
      .reduce((sum, e) => sum + (Number(e.value) || 0), 0);
    cards.push({
      label: 'Active Minutes',
      value: `${totalMin} min`,
      sub: 'Sum of timed sessions',
    });
    cards.push({
      label: 'Fitness Logs',
      value: String(entries.length),
      sub: state.activeCategory ? `Filtered by ${formatCategory(state.activeCategory)}` : 'All fitness categories',
    });
    cards.push({
      label: 'Average Rating',
      value: avgRating,
      sub: 'Session energy & quality',
    });
  } else if (state.route === 'nutrition') {
    const kcal = entries
      .filter((e) => String(e.unit || '').toLowerCase() === 'kcal')
      .reduce((sum, e) => sum + (Number(e.value) || 0), 0);
    const caffeine = entries
      .filter((e) => e.category === 'caffeine' && String(e.unit || '').toLowerCase() === 'mg')
      .reduce((sum, e) => sum + (Number(e.value) || 0), 0);
    cards.push({
      label: 'Logged Energy',
      value: `${kcal} kcal`,
      sub: caffeine ? `Caffeine: ${caffeine} mg` : 'Meals & snacks logged',
    });
    cards.push({
      label: 'Nutrition Logs',
      value: String(entries.length),
      sub: state.activeCategory ? `Filtered by ${formatCategory(state.activeCategory)}` : 'All nutrition categories',
    });
    cards.push({
      label: 'Average Rating',
      value: avgRating,
      sub: 'How well meals fueled you',
    });
  } else if (state.route === 'learning') {
    const studyMin = entries
      .filter((e) => ['min', 'minutes'].includes(String(e.unit || '').toLowerCase()))
      .reduce((sum, e) => sum + (Number(e.value) || 0), 0);
    cards.push({
      label: 'Focus Time',
      value: `${studyMin} min`,
      sub: 'Study, deep work & practice',
    });
    cards.push({
      label: 'Learning Logs',
      value: String(entries.length),
      sub: state.activeCategory ? `Filtered by ${formatCategory(state.activeCategory)}` : 'All learning categories',
    });
    cards.push({
      label: 'Average Rating',
      value: avgRating,
      sub: 'Focus & retention quality',
    });
  } else {
    const activePillars = new Set(entries.map((e) => e.pillar)).size;
    cards.push({
      label: 'Total Entries',
      value: String(entries.length),
      sub: 'Matching current filters',
    });
    cards.push({
      label: 'Pillars Covered',
      value: `${activePillars} / 4`,
      sub: 'Health · Fitness · Nutrition · Learning',
    });
    cards.push({
      label: 'Average Rating',
      value: avgRating,
      sub: 'Across all rated logs',
    });
  }

  dom.pillarStatsRow.innerHTML = cards
    .map(
      (c) => `
      <div class="stat-card">
        <div class="stat-label">${escapeHtml(c.label)}</div>
        <div class="stat-value">${escapeHtml(c.value)}</div>
        <div class="stat-sub">${escapeHtml(c.sub)}</div>
        ${
          typeof c.progress === 'number'
            ? `<div class="progress-track"><div class="progress-fill" style="width:${c.progress}%"></div></div>`
            : ''
        }
      </div>
    `
    )
    .join('');
}

function buildEntryCard(entry) {
  const pillarLabel = PILLARS[entry.pillar]?.label || entry.pillar;
  const ratingText =
    entry.rating != null && entry.rating !== '' ? ` · ★ ${entry.rating}/5` : '';
  const timeText = entry.loggedAt ? formatTime(entry.loggedAt) : '';

  const card = document.createElement('article');
  card.className = 'entry-card';
  card.innerHTML = `
    <div class="entry-main">
      <div class="entry-tags">
        <span class="tag tag-pillar">${escapeHtml(pillarLabel)}</span>
        <span class="tag tag-category">${escapeHtml(formatCategory(entry.category))}</span>
        <span class="tag-id">#${escapeHtml(entry.id)}</span>
      </div>
      <div class="entry-title">${escapeHtml(entry.title)}</div>
      ${entry.note ? `<div class="entry-note">${escapeHtml(entry.note)}</div>` : ''}
    </div>
    <div class="entry-right">
      <div class="entry-metric">
        <div class="entry-value">${escapeHtml(entry.value)} ${escapeHtml(entry.unit)}</div>
        <div class="entry-meta-small">${escapeHtml(timeText)}${escapeHtml(ratingText)}</div>
      </div>
      <div class="entry-actions">
        <button type="button" class="btn btn-ghost btn-xs" data-action="edit">Edit</button>
        <button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete">Delete</button>
      </div>
    </div>
  `;

  card.querySelector('[data-action="edit"]').addEventListener('click', () => openEntryModal(entry));
  card.querySelector('[data-action="delete"]').addEventListener('click', () => handleDeleteEntry(entry));
  return card;
}

function renderEntriesList(container, entries, { emptyTitle, emptySubtitle } = {}) {
  container.innerHTML = '';
  if (!entries.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>${escapeHtml(emptyTitle || 'No matching entries')}</h3>
        <p>${escapeHtml(emptySubtitle || 'Add a new entry or adjust your filters.')}</p>
      </div>
    `;
    return;
  }

  for (const entry of entries) {
    container.appendChild(buildEntryCard(entry));
  }
}

function renderLookupResult() {
  if (!state.lookupEntry) {
    dom.lookupResultWrap.hidden = true;
    dom.lookupResultWrap.innerHTML = '';
    return;
  }

  dom.lookupResultWrap.hidden = false;
  dom.lookupResultWrap.innerHTML = `
    <div class="lookup-result-header">
      <span>Direct ID Lookup Result (GET /api/entries/${escapeHtml(state.lookupEntry.id)})</span>
      <button type="button" class="btn btn-ghost btn-xs" id="clearLookupBtn">Clear</button>
    </div>
  `;
  dom.lookupResultWrap.appendChild(buildEntryCard(state.lookupEntry));
  dom.lookupResultWrap.querySelector('#clearLookupBtn').addEventListener('click', () => {
    state.lookupEntry = null;
    dom.lookupIdInput.value = '';
    renderLookupResult();
  });
}

// Entry Modal (Create / Edit)
function populateCategoryOptions(pillarKey, selectedCat = '') {
  const pillar = PILLARS[pillarKey] || PILLARS.health;
  dom.entryCategory.innerHTML = pillar.categories
    .map(
      (cat) =>
        `<option value="${escapeHtml(cat)}">${escapeHtml(formatCategory(cat))}</option>`
    )
    .join('');

  if (selectedCat && pillar.categories.includes(selectedCat)) {
    dom.entryCategory.value = selectedCat;
  }
}

function syncDefaultUnit() {
  const pillar = PILLARS[dom.entryPillar.value];
  const cat = dom.entryCategory.value;
  if (pillar && pillar.defaultUnit[cat]) {
    dom.entryUnit.value = pillar.defaultUnit[cat];
  }
}

function getPickerCatalog(mode) {
  if (mode === 'fitness') {
    return {
      items: EXERCISES.map((ex) => ({
        id: ex.id,
        name: ex.name,
        group: ex.muscle,
        category: ex.category,
        meta: ex.equipment,
        groupLabel: MUSCLES[ex.muscle]?.label || ex.muscle,
        iconSvg: EXERCISE_ICONS[ex.icon] || EXERCISE_ICONS.barbell,
        val1: ex.defaultReps,
        val2: ex.defaultMinutes,
      })),
      getGroupLabel: (k) => MUSCLES[k]?.label || 'Muscle',
      allLabel: 'All Exercises',
      showFilter: true,
    };
  }
  if (mode === 'health') {
    return {
      items: HEALTH_PRESETS.map((p) => ({
        id: p.id,
        name: p.name,
        group: p.group,
        category: p.category,
        meta: p.meta,
        groupLabel: HEALTH_ORGANS[p.group]?.label || p.group,
        iconSvg: PILLAR_ICONS[p.icon] || PILLAR_ICONS.water,
        val1: p.defaultVal,
        unit: p.unit,
      })),
      getGroupLabel: (k) => HEALTH_ORGANS[k]?.label || 'Health',
      allLabel: 'All Health',
      showFilter: true,
    };
  }
  if (mode === 'nutrition') {
    return {
      items: NUTRITION_PRESETS.map((p) => ({
        id: p.id,
        name: p.name,
        group: p.group,
        category: p.category,
        meta: p.meta,
        groupLabel: NUTRITION_MACROS[p.group]?.label || p.group,
        iconSvg: PILLAR_ICONS[p.icon] || PILLAR_ICONS.protein,
        val1: p.defaultGrams,
        val2: p.defaultKcal,
      })),
      getGroupLabel: (k) => NUTRITION_MACROS[k]?.label || 'Macro',
      allLabel: 'All Foods',
      showFilter: true,
    };
  }
  return {
    items: LEARNING_PRESETS.map((p) => ({
      id: p.id,
      name: p.name,
      group: 'all',
      category: p.category,
      meta: p.meta,
      groupLabel: p.meta,
      iconSvg: PILLAR_ICONS[p.icon] || PILLAR_ICONS.book,
      val1: p.defaultMinutes,
      unit: 'min',
    })),
    getGroupLabel: () => 'Sessions',
    allLabel: 'All Sessions',
    showFilter: false,
  };
}

function getSelectedPickerItem() {
  const catalog = getPickerCatalog(fitnessModalState.mode);
  return catalog.items.find((it) => it.id === fitnessModalState.selectedExerciseId) || catalog.items[0];
}

function syncPickerMetricLabels(chosen) {
  const mode = fitnessModalState.mode;
  if (mode === 'fitness') {
    dom.metricLabel1.textContent = 'Reps';
    dom.fitnessRepsInput.placeholder = 'e.g., 12';
    dom.metricLabel2.textContent = 'Minutes';
    dom.fitnessMinutesInput.placeholder = 'e.g., 15';
    dom.metricGroup2.hidden = false;
    dom.fitnessMetricsRow.classList.remove('is-single');
  } else if (mode === 'nutrition') {
    const macroLabel = NUTRITION_MACROS[chosen?.group]?.label || 'Macro';
    dom.metricLabel1.textContent = `${macroLabel} (g)`;
    dom.fitnessRepsInput.placeholder = 'e.g., 30';
    dom.metricLabel2.textContent = 'Calories (kcal)';
    dom.fitnessMinutesInput.placeholder = 'e.g., 250';
    dom.metricGroup2.hidden = false;
    dom.fitnessMetricsRow.classList.remove('is-single');
  } else if (mode === 'health') {
    const organ = HEALTH_ORGANS[chosen?.group] || HEALTH_ORGANS.hydration;
    dom.metricLabel1.textContent = organ.inputLabel || `Amount (${organ.unit})`;
    dom.fitnessRepsInput.placeholder = `e.g., ${chosen?.val1 ?? ''}`;
    dom.metricGroup2.hidden = true;
    dom.fitnessMetricsRow.classList.add('is-single');
  } else {
    dom.metricLabel1.textContent = 'Minutes';
    dom.fitnessRepsInput.placeholder = 'e.g., 45';
    dom.metricGroup2.hidden = true;
    dom.fitnessMetricsRow.classList.add('is-single');
  }
}

function renderExercisePicker() {
  const catalog = getPickerCatalog(fitnessModalState.mode);
  const groupItems = catalog.items.filter((it) => it.group === fitnessModalState.muscleKey);
  const visible = (!catalog.showFilter || fitnessModalState.filter === 'all')
    ? catalog.items
    : (groupItems.length ? groupItems : catalog.items);

  if (dom.exerciseFilterBar) {
    dom.exerciseFilterBar.hidden = !catalog.showFilter;
  }
  if (catalog.showFilter && dom.exerciseFilterMuscle && dom.exerciseFilterAll) {
    dom.exerciseFilterMuscle.textContent = `${catalog.getGroupLabel(fitnessModalState.muscleKey)} (${groupItems.length})`;
    dom.exerciseFilterMuscle.classList.toggle('is-active', fitnessModalState.filter === 'muscle');
    dom.exerciseFilterAll.textContent = `${catalog.allLabel} (${catalog.items.length})`;
    dom.exerciseFilterAll.classList.toggle('is-active', fitnessModalState.filter === 'all');
  }

  if (!visible.some((it) => it.id === fitnessModalState.selectedExerciseId) && visible.length) {
    fitnessModalState.selectedExerciseId = visible[0].id;
  }

  const activeItem = getSelectedPickerItem();
  syncPickerMetricLabels(activeItem);

  dom.exerciseCardsGrid.innerHTML = visible
    .map((it) => {
      const selected = it.id === fitnessModalState.selectedExerciseId;
      const metaText = catalog.showFilter && fitnessModalState.filter === 'all'
        ? `${it.groupLabel} · ${it.meta}`
        : it.meta;
      return `
        <button
          type="button"
          class="exercise-card ${selected ? 'is-selected' : ''}"
          data-exercise-id="${escapeHtml(it.id)}"
          role="option"
          aria-selected="${selected ? 'true' : 'false'}"
        >
          <span class="exercise-card-icon" aria-hidden="true">${it.iconSvg}</span>
          <span class="exercise-card-body">
            <span class="exercise-card-name">${escapeHtml(it.name)}</span>
            <span class="exercise-card-meta">${escapeHtml(metaText)}</span>
          </span>
          <span class="exercise-card-check" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
        </button>
      `;
    })
    .join('');

  dom.exerciseCardsGrid.querySelectorAll('[data-exercise-id]').forEach((card) => {
    card.addEventListener('click', () => {
      const nextId = card.dataset.exerciseId;
      if (!nextId) return;
      fitnessModalState.selectedExerciseId = nextId;
      const chosen = getSelectedPickerItem();
      if (chosen && !fitnessModalState.dirtyMetrics) {
        dom.fitnessRepsInput.value = String(chosen.val1 ?? '');
        dom.fitnessMinutesInput.value = chosen.val2 != null ? String(chosen.val2) : '';
      }
      renderExercisePicker();
    });
  });
}

function openEntryModal(entry = null, preset = null) {
  hideModalError();

  const pickerModes = new Set(['fitness', 'health', 'nutrition', 'learning']);
  const mode = preset?.mode && pickerModes.has(preset.mode)
    ? preset.mode
    : (entry && pickerModes.has(entry.pillar) ? entry.pillar : null);

  fitnessModalState.active = Boolean(mode);
  fitnessModalState.mode = mode || 'fitness';
  fitnessModalState.dirtyMetrics = false;

  dom.fitnessEntryFields.hidden = !mode;
  dom.standardEntryFields.hidden = Boolean(mode);

  if (mode) {
    const catalog = getPickerCatalog(mode);
    if (entry) {
      dom.entryModalTitle.textContent = `Edit Entry #${entry.id}`;
      dom.saveEntryBtn.textContent = 'Save Changes';
      dom.entryIdField.value = String(entry.id);

      const titleLower = String(entry.title || '').trim().toLowerCase();
      const matched = catalog.items.find((it) => it.name.toLowerCase() === titleLower)
        || catalog.items.find((it) => it.category === entry.category)
        || catalog.items[0];
      fitnessModalState.muscleKey = matched.group;
      fitnessModalState.filter = 'muscle';
      fitnessModalState.selectedExerciseId = matched.id;

      const noteStr = String(entry.note || '');
      if (mode === 'fitness') {
        const repsMatch = noteStr.match(/(\d+)\s*reps/i);
        const minsMatch = noteStr.match(/(\d+(?:\.\d+)?)\s*min/i);
        const unitLower = String(entry.unit || '').toLowerCase();
        dom.fitnessRepsInput.value = repsMatch
          ? repsMatch[1]
          : (unitLower === 'reps' ? String(entry.value ?? '') : '');
        dom.fitnessMinutesInput.value = minsMatch
          ? minsMatch[1]
          : (unitLower === 'min' || unitLower === 'minutes' ? String(entry.value ?? '') : '');
      } else if (mode === 'nutrition') {
        const kcalMatch = noteStr.match(/(\d+(?:\.\d+)?)\s*kcal/i);
        dom.fitnessRepsInput.value = String(entry.value ?? '');
        dom.fitnessMinutesInput.value = kcalMatch ? kcalMatch[1] : '';
      } else {
        dom.fitnessRepsInput.value = String(entry.value ?? '');
        dom.fitnessMinutesInput.value = '';
      }
      fitnessModalState.dirtyMetrics = true;
    } else {
      const groupKey = preset?.groupKey || preset?.muscleKey || catalog.items[0]?.group || 'all';
      const groupItems = catalog.items.filter((it) => it.group === groupKey);
      const firstItem = groupItems[0] || catalog.items[0];

      dom.entryModalTitle.textContent = preset?.modalTitle || 'Log Entry';
      dom.saveEntryBtn.textContent = 'Save Entry';
      dom.entryIdField.value = '';

      fitnessModalState.muscleKey = groupKey;
      fitnessModalState.filter = 'muscle';
      fitnessModalState.selectedExerciseId = firstItem.id;

      dom.fitnessRepsInput.value = String(firstItem.val1 ?? '');
      dom.fitnessMinutesInput.value = firstItem.val2 != null ? String(firstItem.val2) : '';
    }

    renderExercisePicker();
    dom.entryModalBackdrop.hidden = false;
    dom.fitnessRepsInput.focus();
    return;
  }

  if (entry) {
    dom.entryModalTitle.textContent = `Edit Entry #${entry.id}`;
    dom.saveEntryBtn.textContent = 'Save Changes';
    dom.entryIdField.value = String(entry.id);
    dom.entryPillar.value = PILLARS[entry.pillar] ? entry.pillar : 'health';
    populateCategoryOptions(dom.entryPillar.value, entry.category);
    dom.entryTitle.value = entry.title ?? '';
    dom.entryValue.value = entry.value ?? '';
    dom.entryUnit.value = entry.unit ?? '';
    dom.entryRating.value = entry.rating ?? '';
    dom.entryNote.value = entry.note ?? '';
  } else {
    dom.entryModalTitle.textContent = preset?.modalTitle || 'Log New Entry';
    dom.saveEntryBtn.textContent = 'Save Entry';
    dom.entryIdField.value = '';
    const defaultPillar = (preset?.pillar && PILLARS[preset.pillar]) ? preset.pillar : (PILLARS[state.route] ? state.route : 'health');
    dom.entryPillar.value = defaultPillar;
    populateCategoryOptions(defaultPillar, preset?.category || '');
    dom.entryTitle.value = preset?.title || '';
    dom.entryValue.value = preset?.value ?? '';
    syncDefaultUnit();
    if (preset?.unit) dom.entryUnit.value = preset.unit;
    dom.entryRating.value = '';
    dom.entryNote.value = preset?.note || '';
  }

  dom.entryModalBackdrop.hidden = false;
  dom.entryTitle.focus();
}

function closeEntryModal() {
  dom.entryModalBackdrop.hidden = true;
  hideModalError();
}

async function handleSaveEntry(e) {
  e.preventDefault();
  hideModalError();

  const id = dom.entryIdField.value.trim();
  let payload;

  if (fitnessModalState.active) {
    const mode = fitnessModalState.mode;
    const selected = getSelectedPickerItem();
    const raw1 = dom.fitnessRepsInput.value.trim();
    const raw2 = dom.fitnessMinutesInput.value.trim();
    const v1 = raw1 === '' ? null : Number(raw1);
    const v2 = raw2 === '' ? null : Number(raw2);
    const has1 = v1 !== null && !Number.isNaN(v1) && v1 > 0;
    const has2 = v2 !== null && !Number.isNaN(v2) && v2 > 0;

    if (mode === 'fitness') {
      const muscleLabel = MUSCLES[selected.group]?.label || selected.group;
      const noteParts = [];
      if (has1) noteParts.push(`${v1} reps`);
      if (has2) noteParts.push(`${v2} min`);
      noteParts.push(`Target: ${muscleLabel}`);
      payload = {
        pillar: 'fitness',
        category: selected.category,
        title: selected.name,
        value: has2 ? v2 : (has1 ? v1 : ''),
        unit: has2 ? 'min' : 'reps',
        note: noteParts.join(' · '),
      };
    } else if (mode === 'nutrition') {
      const macroLabel = NUTRITION_MACROS[selected.group]?.label || 'Macro';
      const noteParts = [`Macro: ${macroLabel}`];
      if (has2) noteParts.push(`${v2} kcal`);
      payload = {
        pillar: 'nutrition',
        category: selected.category,
        title: selected.name,
        value: has1 ? v1 : '',
        unit: 'g',
        note: noteParts.join(' · '),
      };
    } else if (mode === 'health') {
      const organ = HEALTH_ORGANS[selected.group] || HEALTH_ORGANS.hydration;
      payload = {
        pillar: 'health',
        category: selected.category,
        title: selected.name,
        value: has1 ? v1 : '',
        unit: selected.unit || organ.unit,
        note: `System: ${organ.label}`,
      };
    } else {
      payload = {
        pillar: 'learning',
        category: selected.category,
        title: selected.name,
        value: has1 ? v1 : '',
        unit: 'min',
      };
    }
  } else {
    const rawVal = dom.entryValue.value.trim();
    const rawRating = dom.entryRating.value.trim();

    payload = {
      pillar: dom.entryPillar.value,
      category: dom.entryCategory.value,
      title: dom.entryTitle.value.trim(),
      value: rawVal === '' ? '' : Number(rawVal),
      unit: dom.entryUnit.value.trim(),
    };

    if (rawRating !== '') {
      payload.rating = Number(rawRating);
    }
    const note = dom.entryNote.value.trim();
    if (note !== '' || id) {
      payload.note = note;
    }
  }

  dom.saveEntryBtn.disabled = true;
  try {
    if (id) {
      await updateEntry(id, payload);
    } else {
      await createEntry(payload);
    }
    closeEntryModal();
    hideGlobalAlert();
    await reloadActiveData();
  } catch (err) {
    if (err instanceof ApiError) {
      showModalError(err.status, err.message);
    } else {
      showModalError(0, err.message || 'Could not save entry.');
    }
  } finally {
    dom.saveEntryBtn.disabled = false;
  }
}

async function handleDeleteEntry(entry) {
  const confirmed = window.confirm(`Delete "${entry.title}" (#${entry.id})?`);
  if (!confirmed) return;

  try {
    await deleteEntry(entry.id);
    if (state.lookupEntry && String(state.lookupEntry.id) === String(entry.id)) {
      state.lookupEntry = null;
      renderLookupResult();
    }
    hideGlobalAlert();
    await reloadActiveData();
  } catch (err) {
    if (err instanceof ApiError) {
      showGlobalAlert(err.status, err.message);
    } else {
      showGlobalAlert(0, err.message || 'Could not delete entry.');
    }
  }
}

async function handleLookupById(e) {
  e.preventDefault();
  const id = dom.lookupIdInput.value.trim();
  if (!id) {
    state.lookupEntry = null;
    renderLookupResult();
    return;
  }

  try {
    const found = await getEntryById(id);
    state.lookupEntry = found;
    hideGlobalAlert();
    renderLookupResult();
  } catch (err) {
    state.lookupEntry = null;
    renderLookupResult();
    if (err instanceof ApiError) {
      showGlobalAlert(err.status, err.message);
    } else {
      showGlobalAlert(0, err.message || 'Lookup failed.');
    }
  }
}

async function reloadActiveData() {
  if (state.route === 'home') {
    await refreshAllEntries();
  } else {
    await Promise.all([
      refreshPillarEntries(),
      listEntries().then((all) => { state.allEntries = all; }).catch(() => {}),
    ]);
  }
}

// Settings Modal
async function checkServerConnection() {
  dom.serverStatusDot.className = 'status-dot';
  dom.serverStatusText.textContent = 'Checking connection...';
  try {
    await listEntries({ limit: 1 });
    dom.serverStatusDot.className = 'status-dot is-ok';
    dom.serverStatusText.textContent = `Connected to ${getApiBase() || window.location.origin}`;
  } catch (err) {
    dom.serverStatusDot.className = 'status-dot is-err';
    dom.serverStatusText.textContent = err.message || 'Could not reach server';
  }
}

function openSettingsModal() {
  closeSidebar();
  dom.apiBaseInput.value = getApiBase();
  dom.settingsModalBackdrop.hidden = false;
  checkServerConnection();
}

function closeSettingsModal() {
  dom.settingsModalBackdrop.hidden = true;
}

function bindEvents() {
  // Sidebar open/close & navigation
  dom.openSidebarBtn.addEventListener('click', openSidebar);
  dom.closeSidebarBtn.addEventListener('click', closeSidebar);
  dom.sidebarBackdrop.addEventListener('click', closeSidebar);
  dom.sidebarBrandBtn.addEventListener('click', () => {
    if (chat) chat.startNewChat();
    else {
      closeSidebar();
      navigate('home');
    }
  });

  document.querySelectorAll('[data-sidebar-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeSidebar();
      navigate(btn.dataset.sidebarRoute);
    });
  });

  dom.backToHubBtn.addEventListener('click', () => dismissPillarToHome());
  dom.pillarAddBtn.addEventListener('click', () => openEntryModal());
  dom.globalAlertClose.addEventListener('click', hideGlobalAlert);

  dom.searchInput.addEventListener('input', () => {
    state.searchQuery = dom.searchInput.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => refreshPillarEntries(), 220);
  });

  dom.limitSelect.addEventListener('change', () => {
    state.limit = dom.limitSelect.value;
    refreshPillarEntries();
  });

  dom.lookupIdForm.addEventListener('submit', handleLookupById);

  // Entry modal
  dom.exerciseFilterMuscle.addEventListener('click', () => {
    if (fitnessModalState.filter === 'muscle') return;
    fitnessModalState.filter = 'muscle';
    renderExercisePicker();
  });
  dom.exerciseFilterAll.addEventListener('click', () => {
    if (fitnessModalState.filter === 'all') return;
    fitnessModalState.filter = 'all';
    renderExercisePicker();
  });
  dom.fitnessRepsInput.addEventListener('input', () => {
    fitnessModalState.dirtyMetrics = true;
  });
  dom.fitnessMinutesInput.addEventListener('input', () => {
    fitnessModalState.dirtyMetrics = true;
  });
  dom.entryPillar.addEventListener('change', () => {
    populateCategoryOptions(dom.entryPillar.value);
    if (!dom.entryIdField.value) syncDefaultUnit();
  });
  dom.entryCategory.addEventListener('change', () => {
    if (!dom.entryIdField.value) syncDefaultUnit();
  });
  dom.entryForm.addEventListener('submit', handleSaveEntry);
  dom.closeEntryModalBtn.addEventListener('click', closeEntryModal);
  dom.cancelEntryBtn.addEventListener('click', closeEntryModal);
  dom.entryModalBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.entryModalBackdrop) closeEntryModal();
  });

  // Settings modal
  dom.openSettingsBtn.addEventListener('click', openSettingsModal);
  dom.closeSettingsModalBtn.addEventListener('click', closeSettingsModal);
  dom.cancelSettingsBtn.addEventListener('click', closeSettingsModal);
  dom.settingsModalBackdrop.addEventListener('click', (e) => {
    if (e.target === dom.settingsModalBackdrop) closeSettingsModal();
  });
  dom.settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setApiBase(dom.apiBaseInput.value);
    await checkServerConnection();
    await reloadActiveData();
  });

  window.addEventListener('hashchange', () => {
    const next = getRouteFromHash();
    if (next !== state.route) {
      navigate(next, { updateHash: false });
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!dom.entryModalBackdrop.hidden) closeEntryModal();
      else if (!dom.settingsModalBackdrop.hidden) closeSettingsModal();
      else if (!dom.sidebar.hidden) closeSidebar();
    }
  });
}

function setupPullDownToReturn() {
  const WHEEL_THRESHOLD = 110;
  const TOUCH_THRESHOLD = 78;

  let lastScrolledDownAt = 0;
  let wheelPull = 0;
  let wheelResetTimer = null;
  let touchActive = false;
  let touchStartY = 0;
  let touchStartX = 0;
  let touchPull = 0;

  function canPullDismiss() {
    if (state.route === 'home' || isDismissingPillar) return false;
    if (!dom.entryModalBackdrop.hidden || !dom.settingsModalBackdrop.hidden || !dom.sidebar.hidden) {
      return false;
    }
    return true;
  }

  function applyPullVisual(amount, threshold) {
    const clamped = Math.min(110, amount * 0.65);
    const progress = Math.min(1, amount / threshold);
    dom.viewPillar.classList.remove('is-entering', 'is-spring-back');
    dom.viewPillar.classList.add('is-pulling');
    dom.viewPillar.style.transform = `translateY(${clamped.toFixed(1)}px)`;
    dom.viewPillar.style.opacity = String((1 - progress * 0.22).toFixed(3));

    if (dom.pullReturnIndicator) {
      dom.pullReturnIndicator.classList.toggle('is-visible', amount > 14);
      dom.pullReturnIndicator.classList.toggle('is-ready', amount >= threshold * 0.85);
    }
    if (dom.pullReturnText) {
      dom.pullReturnText.textContent = amount >= threshold * 0.85
        ? 'Release to return to Sensa'
        : 'Pull down to return to Sensa';
    }
  }

  function springBack() {
    wheelPull = 0;
    touchPull = 0;
    if (isDismissingPillar) return;
    dom.viewPillar.classList.remove('is-pulling');
    dom.viewPillar.classList.add('is-spring-back');
    dom.viewPillar.style.transform = 'translateY(0)';
    dom.viewPillar.style.opacity = '1';
    if (dom.pullReturnIndicator) {
      dom.pullReturnIndicator.classList.remove('is-visible', 'is-ready');
    }
    setTimeout(() => {
      if (!isDismissingPillar && wheelPull === 0 && touchPull === 0) {
        dom.viewPillar.classList.remove('is-spring-back');
        dom.viewPillar.style.transform = '';
        dom.viewPillar.style.opacity = '';
      }
    }, 300);
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 2) {
      lastScrolledDownAt = Date.now();
      if (wheelPull > 0) springBack();
    }
  }, { passive: true });

  window.addEventListener('wheel', (e) => {
    if (!canPullDismiss()) return;
    if (window.scrollY > 1) {
      lastScrolledDownAt = Date.now();
      if (wheelPull > 0) springBack();
      return;
    }

    // Ignore residual inertial scroll right after arriving from lower down the page
    if (Date.now() - lastScrolledDownAt < 240) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    if (e.deltaY < 0) {
      wheelPull = Math.min(180, wheelPull + Math.abs(e.deltaY) * 0.55);
      applyPullVisual(wheelPull, WHEEL_THRESHOLD);

      clearTimeout(wheelResetTimer);
      if (wheelPull >= WHEEL_THRESHOLD) {
        wheelPull = 0;
        dismissPillarToHome();
      } else {
        wheelResetTimer = setTimeout(springBack, 190);
      }
    } else if (wheelPull > 0) {
      clearTimeout(wheelResetTimer);
      springBack();
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (!canPullDismiss() || e.touches.length !== 1 || window.scrollY > 1) {
      touchActive = false;
      return;
    }
    touchActive = true;
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    touchPull = 0;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!touchActive || !canPullDismiss() || e.touches.length !== 1) return;
    if (window.scrollY > 1) {
      touchActive = false;
      if (touchPull > 0) springBack();
      return;
    }
    const dy = e.touches[0].clientY - touchStartY;
    const dx = e.touches[0].clientX - touchStartX;
    if (dy > 10 && dy > Math.abs(dx)) {
      touchPull = Math.min(150, (dy - 10) * 0.72);
      applyPullVisual(touchPull, TOUCH_THRESHOLD);
    } else if (touchPull > 0) {
      springBack();
    }
  }, { passive: true });

  const finishTouch = () => {
    if (!touchActive) return;
    touchActive = false;
    if (touchPull >= TOUCH_THRESHOLD) {
      touchPull = 0;
      dismissPillarToHome();
    } else if (touchPull > 0) {
      springBack();
    }
  };

  window.addEventListener('touchend', finishTouch, { passive: true });
  window.addEventListener('touchcancel', finishTouch, { passive: true });
}

function init() {
  bindEvents();
  setupPullDownToReturn();

  mascot = new Mascot3D(dom.mascotCanvasWrap, {
    onHover(pillarKey) {
      if (pillarKey && PILLARS[pillarKey]) {
        dom.mascotHoverPill.classList.add('is-highlighted');
        dom.mascotHoverLabel.textContent = `Open ${PILLARS[pillarKey].label} — ${PILLARS[pillarKey].description}`;
      } else {
        dom.mascotHoverPill.classList.remove('is-highlighted');
        dom.mascotHoverLabel.textContent = getDefaultHoverLabel();
      }
    },
    onSelect(pillarKey) {
      if (pillarKey && PILLARS[pillarKey]) {
        navigate(pillarKey);
      }
    },
  });

  pillarViews.fitness = new FitnessMuscleView(dom.fitnessBodyWrap, {
    onLogMuscle(muscle) {
      openEntryModal(null, {
        mode: 'fitness',
        groupKey: muscle.key,
        modalTitle: `Log ${muscle.label} Workout`,
      });
    },
    onEditEntry: (entry) => openEntryModal(entry),
    onDeleteEntry: (entry) => handleDeleteEntry(entry),
  });

  pillarViews.health = new HealthBodyView(dom.fitnessBodyWrap, {
    onLogItem(organ) {
      openEntryModal(null, {
        mode: 'health',
        groupKey: organ.key,
        modalTitle: `Log ${organ.label}`,
      });
    },
    onEditEntry: (entry) => openEntryModal(entry),
    onDeleteEntry: (entry) => handleDeleteEntry(entry),
  });

  pillarViews.nutrition = new NutritionPlateView(dom.fitnessBodyWrap, {
    onLogItem(macro) {
      openEntryModal(null, {
        mode: 'nutrition',
        groupKey: macro.key,
        modalTitle: `Log ${macro.label}`,
      });
    },
    onEditEntry: (entry) => openEntryModal(entry),
    onDeleteEntry: (entry) => handleDeleteEntry(entry),
  });

  pillarViews.learning = new LearningTrendView(dom.fitnessBodyWrap, {
    onLogItem(day) {
      openEntryModal(null, {
        mode: 'learning',
        groupKey: 'all',
        modalTitle: `Log Study Session · ${day.fullLabel}`,
      });
    },
    onEditEntry: (entry) => openEntryModal(entry),
    onDeleteEntry: (entry) => handleDeleteEntry(entry),
  });

  chat = new SensaChat({
    getEntries: () => state.allEntries,
    onEnsureHome: () => {
      if (state.route !== 'home') navigate('home', { animate: false });
    },
    onSidebarClose: closeSidebar,
    onThinkingChange: (thinking) => mascot && mascot.setThinking(thinking),
    onSyncLayout: (opts, applyDom) => syncCompactLayout(opts, applyDom),
  });

  navigate(getRouteFromHash(), { updateHash: false, animate: false });
}

init();
