export const PILLARS = {
  health: {
    key: 'health',
    label: 'Health',
    description: 'Hydration, medication, sleep, eye care, and daily recovery.',
    categories: ['hydration', 'medication', 'sleep', 'eye_care', 'recovery'],
    defaultUnit: {
      hydration: 'ml',
      medication: 'dose',
      sleep: 'hours',
      eye_care: 'min',
      recovery: 'min',
    },
    iconSvg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
  },
  fitness: {
    key: 'fitness',
    label: 'Fitness',
    description: 'Strength sessions, cardio, mobility, walking, and sports.',
    categories: ['strength', 'cardio', 'mobility', 'walking', 'sport'],
    defaultUnit: {
      strength: 'min',
      cardio: 'min',
      mobility: 'min',
      walking: 'steps',
      sport: 'min',
    },
    iconSvg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3 9.5v5"/><path d="M21 9.5v5"/><path d="M6.5 12h11"/></svg>`,
  },
  nutrition: {
    key: 'nutrition',
    label: 'Nutrition',
    description: 'Meals, snacks, caffeine intake, and daily supplements.',
    categories: ['meal', 'snack', 'caffeine', 'supplement'],
    defaultUnit: {
      meal: 'kcal',
      snack: 'kcal',
      caffeine: 'mg',
      supplement: 'serving',
    },
    iconSvg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8.2C13.8 6.4 19.5 6.8 19.5 12.2 19.5 17.4 16.5 21 14 21c-1 0-1.5-.7-2-.7s-1 .7-2 .7c-2.5 0-5.5-3.6-5.5-8.8 0-5.4 5.7-5.8 7.5-4z"/><path d="M12 8.2c0-2 .6-3.8 2-5"/><path d="M12.3 5.8c1.9-1.2 4-.8 4.9.4-1.9.9-3.8.7-4.9-.4z"/></svg>`,
  },
  learning: {
    key: 'learning',
    label: 'Learning',
    description: 'Study blocks, reading, deep work, and skill practice.',
    categories: ['study', 'reading', 'deep_work', 'practice'],
    defaultUnit: {
      study: 'min',
      reading: 'pages',
      deep_work: 'min',
      practice: 'min',
    },
    iconSvg: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a3 3 0 0 1 2 1 3 3 0 0 1 2-1h5.5A2.5 2.5 0 0 1 22 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14a2 2 0 0 0-2 1 2 2 0 0 0-2-1H3.5A1.5 1.5 0 0 1 2 18.5v-13z"/><path d="M12 4v17"/></svg>`,
  },
};

export const PILLAR_ORDER = ['health', 'fitness', 'nutrition', 'learning'];

const STORAGE_API_KEY = 'sensa_api_base';

export function getApiBase() {
  const saved = localStorage.getItem(STORAGE_API_KEY);
  if (saved !== null) return saved.replace(/\/+$/, '');
  if (window.location.protocol === 'file:') return 'http://localhost:3000';
  if (window.location.port === '3000') return '';
  return 'http://localhost:3000';
}

export function setApiBase(url) {
  const cleaned = url.trim().replace(/\/+$/, '');
  localStorage.setItem(STORAGE_API_KEY, cleaned);
}

export function formatCategory(cat) {
  return String(cat || '').replace(/_/g, ' ');
}

export function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
