import { formatTime } from './config.js';

export const MUSCLES = {
  traps: {
    key: 'traps',
    label: 'Traps',
    region: 'Upper Back & Neck',
    views: ['front', 'back'],
    defaultTitle: 'Traps & Shrugs',
    keywords: ['trap', 'shrug', 'neck', 'трапец', 'шраг'],
  },
  shoulders: {
    key: 'shoulders',
    label: 'Shoulders',
    region: 'Deltoids',
    views: ['front', 'back'],
    defaultTitle: 'Shoulder Press & Raises',
    keywords: ['shoulder', 'delt', 'ohp', 'overhead', 'lateral raise', 'military', 'плеч', 'дельт'],
  },
  chest: {
    key: 'chest',
    label: 'Chest',
    region: 'Pectorals',
    views: ['front'],
    defaultTitle: 'Chest Bench & Push',
    keywords: ['chest', 'pec', 'bench', 'push-up', 'pushup', 'push up', 'fly', 'груд', 'жим', 'отжим'],
  },
  biceps: {
    key: 'biceps',
    label: 'Biceps',
    region: 'Front Upper Arm',
    views: ['front'],
    defaultTitle: 'Biceps Curls',
    keywords: ['bicep', 'curl', 'chin-up', 'chinup', 'бицепс', 'сгибан'],
  },
  triceps: {
    key: 'triceps',
    label: 'Triceps',
    region: 'Back Upper Arm',
    views: ['back'],
    defaultTitle: 'Triceps Dips & Pushdowns',
    keywords: ['tricep', 'dip', 'pushdown', 'skullcrusher', 'трицепс', 'брусь'],
  },
  forearms: {
    key: 'forearms',
    label: 'Forearms',
    region: 'Lower Arm & Grip',
    views: ['front', 'back'],
    defaultTitle: 'Forearms & Grip Work',
    keywords: ['forearm', 'grip', 'wrist', 'farmer', 'предплеч', 'хват'],
  },
  abs: {
    key: 'abs',
    label: 'Abs & Core',
    region: 'Abdominals & Obliques',
    views: ['front'],
    defaultTitle: 'Core & Abs Circuit',
    keywords: ['abs', 'core', 'plank', 'crunch', 'sit-up', 'situp', 'oblique', 'пресс', 'кор', 'планк'],
  },
  back: {
    key: 'back',
    label: 'Upper Back & Lats',
    region: 'Latissimus & Rhomboids',
    views: ['back'],
    defaultTitle: 'Pull-Ups & Rows',
    keywords: ['back', 'lat', 'row', 'pull-up', 'pullup', 'pull up', 'pulldown', 'спин', 'широчайш', 'тяг', 'подтяг'],
  },
  lower_back: {
    key: 'lower_back',
    label: 'Lower Back',
    region: 'Spinal Erectors',
    views: ['back'],
    defaultTitle: 'Deadlift & Lower Back',
    keywords: ['lower back', 'deadlift', 'hyperextension', 'erector', 'поясниц', 'станов'],
  },
  glutes: {
    key: 'glutes',
    label: 'Glutes',
    region: 'Gluteus Maximus',
    views: ['back'],
    defaultTitle: 'Glutes & Hip Thrust',
    keywords: ['glute', 'hip thrust', 'bridge', 'squat', 'lunge', 'ягодиц', 'присед'],
  },
  quads: {
    key: 'quads',
    label: 'Quads',
    region: 'Front Thigh',
    views: ['front'],
    defaultTitle: 'Quads & Squats',
    keywords: ['quad', 'squat', 'leg press', 'lunge', 'leg extension', 'legs', 'квадр', 'присед', 'выпад', 'ног'],
  },
  hamstrings: {
    key: 'hamstrings',
    label: 'Hamstrings',
    region: 'Back Thigh',
    views: ['back'],
    defaultTitle: 'Hamstrings & RDL',
    keywords: ['hamstring', 'rdl', 'romanian', 'leg curl', 'deadlift', 'legs', 'бицепс бедр', 'задняя поверхн'],
  },
  calves: {
    key: 'calves',
    label: 'Calves',
    region: 'Lower Leg',
    views: ['front', 'back'],
    defaultTitle: 'Calves & Raises',
    keywords: ['calf', 'calves', 'skipping', 'jump rope', 'run', 'икр', 'бег'],
  },
};

export const MUSCLE_ORDER = [
  'chest',
  'shoulders',
  'biceps',
  'triceps',
  'abs',
  'back',
  'lower_back',
  'forearms',
  'quads',
  'glutes',
  'hamstrings',
  'calves',
  'traps',
];

export const EXERCISE_ICONS = {
  barbell: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3 9.5v5"/><path d="M21 9.5v5"/><path d="M6.5 12h11"/></svg>`,
  pushup: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="7" r="2"/><path d="M4 17h16"/><path d="M6 17l3-6 7 1 2 5"/><path d="M16 12v5"/></svg>`,
  dumbbell: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="3.5" height="8" rx="1"/><rect x="17.5" y="8" width="3.5" height="8" rx="1"/><line x1="6.5" y1="12" x2="17.5" y2="12"/></svg>`,
  pullup: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="5" x2="21" y2="5"/><circle cx="12" cy="9" r="2"/><path d="M7 5l2 6h6l2-6"/><path d="M10 11v8"/><path d="M14 11v8"/></svg>`,
  cable: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="3" x2="12" y2="12"/><path d="M7 12h10"/><path d="M8 12l-2 7"/><path d="M16 12l2 7"/></svg>`,
  core: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="16" rx="4"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="6" y1="10" x2="18" y2="10"/><line x1="6" y1="15" x2="18" y2="15"/></svg>`,
  squat: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M7 9h10"/><path d="M12 7v5l-4 3 1 5"/><path d="M12 12l4 3-1 5"/></svg>`,
  deadlift: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="17" r="2.5"/><line x1="7.5" y1="17" x2="16.5" y2="17"/><path d="M12 17V9"/><circle cx="12" cy="5.5" r="2"/></svg>`,
  cardio: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="5" r="2"/><path d="M7 18l3-5 4 1 3-4"/><path d="M10 13l-2-4 5-1"/><path d="M14 14l2 5"/></svg>`,
  grip: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12V6a1.5 1.5 0 0 1 3 0v5"/><path d="M10 10V5a1.5 1.5 0 0 1 3 0v6"/><path d="M13 11V6.5a1.5 1.5 0 0 1 3 0V13"/><path d="M7 12v3a5 5 0 0 0 10 0v-2"/></svg>`,
};

export const EXERCISES = [
  // Chest
  { id: 'bench_press', name: 'Bench Press', muscle: 'chest', category: 'strength', equipment: 'Barbell', defaultReps: 10, defaultMinutes: 15, icon: 'barbell' },
  { id: 'push_ups', name: 'Push-Ups', muscle: 'chest', category: 'strength', equipment: 'Bodyweight', defaultReps: 20, defaultMinutes: 10, icon: 'pushup' },
  { id: 'dumbbell_fly', name: 'Dumbbell Flyes', muscle: 'chest', category: 'strength', equipment: 'Dumbbells', defaultReps: 12, defaultMinutes: 12, icon: 'dumbbell' },

  // Shoulders
  { id: 'overhead_press', name: 'Overhead Press', muscle: 'shoulders', category: 'strength', equipment: 'Barbell', defaultReps: 10, defaultMinutes: 15, icon: 'barbell' },
  { id: 'lateral_raises', name: 'Lateral Raises', muscle: 'shoulders', category: 'strength', equipment: 'Dumbbells', defaultReps: 15, defaultMinutes: 10, icon: 'dumbbell' },
  { id: 'face_pulls', name: 'Face Pulls', muscle: 'shoulders', category: 'strength', equipment: 'Cable', defaultReps: 15, defaultMinutes: 10, icon: 'cable' },

  // Biceps
  { id: 'barbell_curl', name: 'Barbell Curl', muscle: 'biceps', category: 'strength', equipment: 'Barbell', defaultReps: 12, defaultMinutes: 12, icon: 'barbell' },
  { id: 'hammer_curls', name: 'Hammer Curls', muscle: 'biceps', category: 'strength', equipment: 'Dumbbells', defaultReps: 12, defaultMinutes: 10, icon: 'dumbbell' },

  // Triceps
  { id: 'triceps_dips', name: 'Triceps Dips', muscle: 'triceps', category: 'strength', equipment: 'Bodyweight', defaultReps: 12, defaultMinutes: 12, icon: 'pushup' },
  { id: 'cable_pushdown', name: 'Cable Pushdowns', muscle: 'triceps', category: 'strength', equipment: 'Cable', defaultReps: 15, defaultMinutes: 10, icon: 'cable' },

  // Forearms
  { id: 'wrist_curls', name: 'Wrist Curls', muscle: 'forearms', category: 'strength', equipment: 'Dumbbells', defaultReps: 15, defaultMinutes: 10, icon: 'grip' },
  { id: 'farmers_walk', name: "Farmer's Walk", muscle: 'forearms', category: 'strength', equipment: 'Dumbbells', defaultReps: 4, defaultMinutes: 12, icon: 'dumbbell' },
  { id: 'dead_hang', name: 'Dead Hang', muscle: 'forearms', category: 'strength', equipment: 'Pull-Up Bar', defaultReps: 3, defaultMinutes: 8, icon: 'pullup' },

  // Abs & Core
  { id: 'plank', name: 'Plank Hold', muscle: 'abs', category: 'strength', equipment: 'Bodyweight', defaultReps: 3, defaultMinutes: 10, icon: 'core' },
  { id: 'crunches', name: 'Crunches', muscle: 'abs', category: 'strength', equipment: 'Bodyweight', defaultReps: 25, defaultMinutes: 10, icon: 'core' },
  { id: 'leg_raises', name: 'Hanging Leg Raises', muscle: 'abs', category: 'strength', equipment: 'Pull-Up Bar', defaultReps: 12, defaultMinutes: 10, icon: 'pullup' },

  // Upper Back & Lats
  { id: 'pull_ups', name: 'Pull-Ups', muscle: 'back', category: 'strength', equipment: 'Bodyweight', defaultReps: 10, defaultMinutes: 15, icon: 'pullup' },
  { id: 'barbell_rows', name: 'Barbell Rows', muscle: 'back', category: 'strength', equipment: 'Barbell', defaultReps: 10, defaultMinutes: 15, icon: 'barbell' },
  { id: 'lat_pulldown', name: 'Lat Pulldown', muscle: 'back', category: 'strength', equipment: 'Cable', defaultReps: 12, defaultMinutes: 12, icon: 'cable' },

  // Lower Back
  { id: 'deadlift', name: 'Deadlift', muscle: 'lower_back', category: 'strength', equipment: 'Barbell', defaultReps: 8, defaultMinutes: 20, icon: 'deadlift' },
  { id: 'back_extensions', name: 'Back Extensions', muscle: 'lower_back', category: 'strength', equipment: 'Bodyweight', defaultReps: 15, defaultMinutes: 10, icon: 'core' },

  // Glutes
  { id: 'hip_thrust', name: 'Hip Thrust', muscle: 'glutes', category: 'strength', equipment: 'Barbell', defaultReps: 12, defaultMinutes: 15, icon: 'barbell' },
  { id: 'split_squat', name: 'Bulgarian Split Squat', muscle: 'glutes', category: 'strength', equipment: 'Dumbbells', defaultReps: 10, defaultMinutes: 15, icon: 'squat' },

  // Quads
  { id: 'barbell_squat', name: 'Barbell Squat', muscle: 'quads', category: 'strength', equipment: 'Barbell', defaultReps: 10, defaultMinutes: 20, icon: 'squat' },
  { id: 'lunges', name: 'Walking Lunges', muscle: 'quads', category: 'strength', equipment: 'Dumbbells', defaultReps: 16, defaultMinutes: 15, icon: 'squat' },
  { id: 'leg_press', name: 'Leg Press', muscle: 'quads', category: 'strength', equipment: 'Machine', defaultReps: 12, defaultMinutes: 15, icon: 'squat' },

  // Hamstrings
  { id: 'romanian_deadlift', name: 'Romanian Deadlift', muscle: 'hamstrings', category: 'strength', equipment: 'Barbell', defaultReps: 10, defaultMinutes: 15, icon: 'deadlift' },
  { id: 'leg_curl', name: 'Hamstring Leg Curl', muscle: 'hamstrings', category: 'strength', equipment: 'Machine', defaultReps: 12, defaultMinutes: 12, icon: 'squat' },

  // Calves
  { id: 'calf_raises', name: 'Standing Calf Raises', muscle: 'calves', category: 'strength', equipment: 'Bodyweight', defaultReps: 20, defaultMinutes: 10, icon: 'squat' },
  { id: 'running', name: 'Running / Jump Rope', muscle: 'calves', category: 'cardio', equipment: 'Cardio', defaultReps: 1, defaultMinutes: 25, icon: 'cardio' },

  // Traps
  { id: 'dumbbell_shrugs', name: 'Dumbbell Shrugs', muscle: 'traps', category: 'strength', equipment: 'Dumbbells', defaultReps: 15, defaultMinutes: 10, icon: 'dumbbell' },
  { id: 'upright_row', name: 'Upright Row', muscle: 'traps', category: 'strength', equipment: 'Barbell', defaultReps: 12, defaultMinutes: 12, icon: 'barbell' },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getLoadBand(pct) {
  if (pct >= 70) return { level: 'high', label: 'Heavy Load', recovery: 'Rest 24–48h' };
  if (pct >= 35) return { level: 'medium', label: 'Active Load', recovery: 'Recovering' };
  if (pct > 0) return { level: 'light', label: 'Light Load', recovery: 'Mostly fresh' };
  return { level: 'fresh', label: 'Fresh', recovery: 'Ready to train' };
}

function detectMusclesForEntry(entry) {
  const text = `${entry.title || ''} ${entry.note || ''}`.toLowerCase();
  const matched = new Map();

  for (const key of MUSCLE_ORDER) {
    const def = MUSCLES[key];
    if (def.keywords.some((kw) => text.includes(kw))) {
      matched.set(key, 1.0);
    }
  }

  // Compound split hints
  if (text.includes('upper')) {
    ['chest', 'back', 'shoulders', 'biceps', 'triceps'].forEach((k) => {
      if (!matched.has(k)) matched.set(k, 0.78);
    });
  }
  if (text.includes('lower') || text.includes('leg day')) {
    ['quads', 'hamstrings', 'glutes', 'calves'].forEach((k) => {
      if (!matched.has(k)) matched.set(k, 0.85);
    });
  }
  if (text.includes('push') && !text.includes('pushdown')) {
    ['chest', 'shoulders', 'triceps'].forEach((k) => {
      if (!matched.has(k)) matched.set(k, 0.85);
    });
  }
  if (text.includes('pull')) {
    ['back', 'biceps', 'forearms', 'traps'].forEach((k) => {
      if (!matched.has(k)) matched.set(k, 0.82);
    });
  }
  if (text.includes('full body') || text.includes('fullbody')) {
    ['chest', 'back', 'shoulders', 'abs', 'quads', 'hamstrings', 'glutes'].forEach((k) => {
      if (!matched.has(k)) matched.set(k, 0.7);
    });
  }

  // Category fallback when no explicit muscle keyword matched
  if (matched.size === 0) {
    const cat = String(entry.category || '').toLowerCase();
    if (cat === 'cardio' || cat === 'walking') {
      matched.set('quads', 0.65);
      matched.set('calves', 0.75);
      matched.set('hamstrings', 0.55);
      matched.set('glutes', 0.45);
    } else if (cat === 'sport') {
      matched.set('quads', 0.55);
      matched.set('calves', 0.55);
      matched.set('abs', 0.5);
      matched.set('shoulders', 0.45);
    } else if (cat === 'mobility') {
      matched.set('lower_back', 0.35);
      matched.set('hamstrings', 0.35);
      matched.set('shoulders', 0.35);
    } else {
      matched.set('chest', 0.5);
      matched.set('back', 0.5);
      matched.set('quads', 0.5);
      matched.set('abs', 0.45);
    }
  }

  return matched;
}

export function computeMuscleStates(entries) {
  const now = Date.now();
  const map = {};

  for (const key of MUSCLE_ORDER) {
    map[key] = {
      ...MUSCLES[key],
      load: 0,
      sessions: [],
      lastEntry: null,
      lastTimestamp: 0,
      totalMinutes: 0,
    };
  }

  for (const entry of entries || []) {
    if (entry.pillar && entry.pillar !== 'fitness') continue;
    const weights = detectMusclesForEntry(entry);

    const ts = entry.loggedAt ? new Date(entry.loggedAt).getTime() : now;
    const hoursAgo = Number.isNaN(ts) ? 0 : Math.max(0, (now - ts) / 3600000);
    const decay =
      hoursAgo <= 24 ? 1.0 :
      hoursAgo <= 48 ? 0.68 :
      hoursAgo <= 72 ? 0.38 :
      hoursAgo <= 120 ? 0.16 : 0.06;

    const val = Number(entry.value) || 0;
    const unit = String(entry.unit || '').toLowerCase();
    const isMinutes = unit === 'min' || unit === 'minutes';
    const intensityFactor = isMinutes
      ? Math.min(1.35, Math.max(0.55, val / 40))
      : Math.min(1.25, Math.max(0.65, val / 20));
    const ratingBoost = entry.rating ? 0.8 + Number(entry.rating) * 0.08 : 1.0;

    for (const [mKey, w] of weights.entries()) {
      const target = map[mKey];
      if (!target) continue;

      const contribution = Math.round(52 * w * intensityFactor * ratingBoost * decay);
      target.load = Math.min(100, target.load + contribution);
      target.sessions.push(entry);
      if (isMinutes) target.totalMinutes += val;
      if (!target.lastEntry || ts >= target.lastTimestamp) {
        target.lastEntry = entry;
        target.lastTimestamp = ts;
      }
    }
  }

  // Sort each muscle's sessions newest first
  for (const key of MUSCLE_ORDER) {
    map[key].sessions.sort((a, b) => {
      const ta = a.loggedAt ? new Date(a.loggedAt).getTime() : 0;
      const tb = b.loggedAt ? new Date(b.loggedAt).getTime() : 0;
      return tb - ta;
    });
  }

  return map;
}

function formatLastTrained(entry) {
  if (!entry) return 'Not trained yet';
  if (!entry.loggedAt) return 'Recently logged';
  const d = new Date(entry.loggedAt);
  if (Number.isNaN(d.getTime())) return 'Recently logged';

  const hours = (Date.now() - d.getTime()) / 3600000;
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${Math.round(hours)}h ago · ${formatTime(entry.loggedAt)}`;
  const days = Math.floor(hours / 24);
  if (days === 1) return `Yesterday · ${formatTime(entry.loggedAt)}`;
  return `${days}d ago · ${formatTime(entry.loggedAt)}`;
}

const BODY_SILHOUETTE_PATH =
  'M 150 18 C 135 18 126 28 126 44 C 123 45 122 50 124 55 C 125 58 127 59 128 60 C 129 67 134 74 137 78 C 136 86 131 92 122 97 C 110 101 98 104 86 107 C 71 111 63 124 62 142 C 61 156 59 170 57 186 C 55 200 54 214 52 226 C 46 242 43 262 46 284 C 48 296 51 306 52 315 C 49 326 48 338 50 350 C 52 357 56 359 59 354 C 61 348 62 339 63 332 C 65 339 67 345 70 344 C 72 342 71 332 69 322 C 68 317 67 312 66 308 C 72 292 78 270 81 248 C 83 234 83 222 84 210 C 88 196 91 180 93 166 C 95 184 98 206 102 228 C 104 242 102 256 97 272 C 90 296 86 326 88 360 C 90 388 96 414 102 436 C 103 448 101 460 97 476 C 92 496 94 522 102 552 L 106 574 C 100 584 90 594 87 600 C 86 604 95 606 108 605 C 119 604 126 599 126 592 L 124 574 C 130 548 135 516 135 486 C 135 470 132 456 132 442 C 138 416 144 382 146 340 L 150 326 L 154 340 C 156 382 162 416 168 442 C 168 456 165 470 165 486 C 165 516 170 548 176 574 L 174 592 C 174 599 181 604 192 605 C 205 606 214 604 213 600 C 210 594 200 584 194 574 L 198 552 C 206 522 208 496 203 476 C 199 460 197 448 198 436 C 204 414 210 388 212 360 C 214 326 210 296 203 272 C 198 256 196 242 198 228 C 202 206 205 184 207 166 C 209 180 212 196 216 210 C 217 222 217 234 219 248 C 222 270 228 292 234 308 C 233 312 232 317 231 322 C 229 332 228 342 230 344 C 233 345 235 339 237 332 C 238 339 239 348 241 354 C 244 359 248 357 250 350 C 252 338 251 326 248 315 C 249 306 252 296 254 284 C 257 262 254 242 248 226 C 246 214 245 200 243 186 C 241 170 239 156 238 142 C 237 124 229 111 214 107 C 202 104 190 101 178 97 C 169 92 164 86 163 78 C 166 74 171 67 172 60 C 173 59 175 58 176 55 C 178 50 177 45 174 44 C 174 28 165 18 150 18 Z';

const ANATOMY_DETAILS = {
  front: [
    'M 107 438 C 112 433 121 433 126 439 C 127 447 123 454 116 455 C 109 454 105 447 107 438 Z',
    'M 193 438 C 188 433 179 433 174 439 C 173 447 177 454 184 455 C 191 454 195 447 193 438 Z',
  ],
  back: [
    'M 113 546 L 119 546 L 118 574 L 113 574 Z',
    'M 187 546 L 181 546 L 182 574 L 187 574 Z',
  ],
};

const ANATOMY_PATHS = {
  front: {
    traps: [
      'M 136 83 C 128 94 114 101 97 106 C 103 111 116 112 128 107 C 134 102 137 93 136 83 Z',
      'M 164 83 C 172 94 186 101 203 106 C 197 111 184 112 172 107 C 166 102 163 93 164 83 Z',
      'M 139 81 C 140 91 143 101 147 109 L 138 108 C 136 100 137 90 139 81 Z',
      'M 161 81 C 160 91 157 101 153 109 L 162 108 C 164 100 163 90 161 81 Z',
    ],
    shoulders: [
      'M 93 108 C 76 111 65 125 65 144 C 66 155 72 162 79 158 C 87 151 92 138 95 124 C 96 116 96 111 93 108 Z',
      'M 207 108 C 224 111 235 125 235 144 C 234 155 228 162 221 158 C 213 151 208 138 205 124 C 204 116 204 111 207 108 Z',
    ],
    chest: [
      'M 101 115 C 114 110 133 111 146 119 C 147 133 147 148 145 160 C 134 170 112 170 98 156 C 92 147 93 128 101 115 Z',
      'M 199 115 C 186 110 167 111 154 119 C 153 133 153 148 155 160 C 166 170 188 170 202 156 C 208 147 207 128 199 115 Z',
    ],
    biceps: [
      'M 66 158 C 59 175 58 198 62 218 L 69 221 C 69 200 71 178 73 161 Z',
      'M 234 158 C 241 175 242 198 238 218 L 231 221 C 231 200 229 178 227 161 Z',
      'M 76 161 C 73 179 72 201 72 222 C 78 223 84 216 86 204 C 89 188 90 171 88 159 C 84 162 79 163 76 161 Z',
      'M 224 161 C 227 179 228 201 228 222 C 222 223 216 216 214 204 C 211 188 210 171 212 159 C 216 162 221 163 224 161 Z',
    ],
    forearms: [
      'M 57 224 C 48 242 46 266 51 294 L 56 306 L 61 304 C 58 278 60 252 67 230 Z',
      'M 243 224 C 252 242 254 266 249 294 L 244 306 L 239 304 C 242 278 240 252 233 230 Z',
      'M 70 230 C 64 252 62 278 63 303 L 67 302 C 74 280 79 254 81 228 Z',
      'M 230 230 C 236 252 238 278 237 303 L 233 302 C 226 280 221 254 219 228 Z',
    ],
    abs: [
      'M 97 168 C 103 174 111 178 118 180 L 116 232 C 110 228 106 218 103 204 C 100 190 97 178 97 168 Z',
      'M 203 168 C 197 174 189 178 182 180 L 184 232 C 190 228 194 218 197 204 C 200 190 203 178 203 168 Z',
      'M 103 236 C 108 238 114 242 117 248 C 117 259 113 268 106 271 C 101 264 101 250 103 236 Z',
      'M 197 236 C 192 238 186 242 183 248 C 183 259 187 268 194 271 C 199 264 199 250 197 236 Z',
      'M 124 171 C 132 169 141 171 146 176 C 147 183 147 190 145 196 C 138 199 129 198 122 193 C 121 185 122 177 124 171 Z',
      'M 176 171 C 168 169 159 171 154 176 C 153 183 153 190 155 196 C 162 199 171 198 178 193 C 179 185 178 177 176 171 Z',
      'M 122 199 C 130 198 139 200 146 204 C 147 211 147 218 145 224 C 138 227 129 226 122 221 C 121 213 121 205 122 199 Z',
      'M 178 199 C 170 198 161 200 154 204 C 153 211 153 218 155 224 C 162 227 171 226 178 221 C 179 213 179 205 178 199 Z',
      'M 123 228 C 131 227 139 229 146 233 C 147 240 147 247 145 253 C 138 256 130 254 124 249 C 122 241 122 234 123 228 Z',
      'M 177 228 C 169 227 161 229 154 233 C 153 240 153 247 155 253 C 162 256 170 254 176 249 C 178 241 178 234 177 228 Z',
      'M 126 257 C 133 257 140 259 146 263 L 146 294 C 137 290 130 278 126 257 Z',
      'M 174 257 C 167 257 160 259 154 263 L 154 294 C 163 290 170 278 174 257 Z',
    ],
    quads: [
      'M 99 282 C 88 312 88 354 96 392 C 99 406 103 418 106 426 L 111 421 C 105 388 104 344 108 302 Z',
      'M 201 282 C 212 312 212 354 204 392 C 201 406 197 418 194 426 L 189 421 C 195 388 196 344 192 302 Z',
      'M 111 292 C 107 328 109 372 115 416 C 118 420 122 420 124 415 C 128 374 128 332 123 296 Z',
      'M 189 292 C 193 328 191 372 185 416 C 182 420 178 420 176 415 C 172 374 172 332 177 296 Z',
      'M 129 348 C 131 374 130 400 126 420 C 133 418 139 406 141 388 C 142 372 138 356 129 348 Z',
      'M 171 348 C 169 374 170 400 174 420 C 167 418 161 406 159 388 C 158 372 162 356 171 348 Z',
      'M 126 296 C 133 306 139 324 142 346 C 136 346 131 338 128 326 Z',
      'M 174 296 C 167 306 161 324 158 346 C 164 346 169 338 172 326 Z',
    ],
    calves: [
      'M 101 474 C 95 498 98 528 107 558 L 113 556 C 109 526 108 498 110 476 Z',
      'M 199 474 C 205 498 202 528 193 558 L 187 556 C 191 526 192 498 190 476 Z',
      'M 122 472 C 129 492 132 514 126 538 L 117 552 C 115 524 116 496 122 472 Z',
      'M 178 472 C 171 492 168 514 174 538 L 183 552 C 185 524 184 496 178 472 Z',
    ],
  },
  back: {
    traps: [
      'M 138 83 L 148 83 L 148 184 C 138 168 127 148 116 128 C 110 119 103 112 97 108 C 113 103 129 95 138 83 Z',
      'M 162 83 L 152 83 L 152 184 C 162 168 173 148 184 128 C 190 119 197 112 203 108 C 187 103 171 95 162 83 Z',
    ],
    shoulders: [
      'M 93 109 C 76 112 65 125 65 144 C 66 155 73 160 81 156 C 89 148 96 135 99 121 C 99 115 97 111 93 109 Z',
      'M 207 109 C 224 112 235 125 235 144 C 234 155 227 160 219 156 C 211 148 204 135 201 121 C 201 115 203 111 207 109 Z',
    ],
    back: [
      'M 102 125 C 111 133 121 146 129 160 C 119 166 106 165 97 156 C 95 144 97 133 102 125 Z',
      'M 198 125 C 189 133 179 146 171 160 C 181 166 194 165 203 156 C 205 144 203 133 198 125 Z',
      'M 96 162 C 108 169 122 169 134 164 L 146 190 C 136 206 122 220 106 228 C 99 208 95 184 96 162 Z',
      'M 204 162 C 192 169 178 169 166 164 L 154 190 C 164 206 178 220 194 228 C 201 208 205 184 204 162 Z',
    ],
    triceps: [
      'M 66 158 C 58 176 57 196 62 216 L 71 212 C 73 196 75 178 76 162 Z',
      'M 234 158 C 242 176 243 196 238 216 L 229 212 C 227 196 225 178 224 162 Z',
      'M 79 161 C 78 180 76 198 74 216 L 82 218 C 87 200 90 180 88 159 Z',
      'M 221 161 C 222 180 224 198 226 216 L 218 218 C 213 200 210 180 212 159 Z',
    ],
    forearms: [
      'M 57 224 C 48 242 46 266 51 294 L 56 306 L 61 304 C 58 278 60 252 67 230 Z',
      'M 243 224 C 252 242 254 266 249 294 L 244 306 L 239 304 C 242 278 240 252 233 230 Z',
      'M 70 230 C 64 252 62 278 63 303 L 67 302 C 74 280 79 254 81 228 Z',
      'M 230 230 C 236 252 238 278 237 303 L 233 302 C 226 280 221 254 219 228 Z',
    ],
    lower_back: [
      'M 148 195 L 148 264 C 134 263 118 258 108 248 L 106 232 C 121 224 136 211 148 195 Z',
      'M 152 195 L 152 264 C 166 263 182 258 192 248 L 194 232 C 179 224 164 211 152 195 Z',
    ],
    glutes: [
      'M 103 258 C 91 278 89 308 99 329 C 111 340 134 338 147 321 L 147 269 C 131 270 115 266 103 258 Z',
      'M 197 258 C 209 278 211 308 201 329 C 189 340 166 338 153 321 L 153 269 C 169 270 185 266 197 258 Z',
    ],
    hamstrings: [
      'M 96 335 C 90 366 93 398 101 430 L 116 428 C 116 394 117 364 118 339 Z',
      'M 204 335 C 210 366 207 398 199 430 L 184 428 C 184 394 183 364 182 339 Z',
      'M 122 339 C 121 368 121 396 120 428 L 131 426 C 138 398 142 366 142 332 Z',
      'M 178 339 C 179 368 179 396 180 428 L 169 426 C 162 398 158 366 158 332 Z',
    ],
    calves: [
      'M 99 468 C 92 490 94 516 103 538 L 114 544 C 115 516 116 490 115 468 Z',
      'M 201 468 C 208 490 206 516 197 538 L 186 544 C 185 516 184 490 185 468 Z',
      'M 119 468 C 119 492 119 518 118 546 L 128 536 C 135 512 135 488 129 468 Z',
      'M 181 468 C 181 492 181 518 182 546 L 172 536 C 165 512 165 488 171 468 Z',
    ],
  },
};

function buildBodySvg(side, states, selectedKey) {
  const map = ANATOMY_PATHS[side] || ANATOMY_PATHS.front;
  const details = ANATOMY_DETAILS[side] || [];
  const keys = Object.keys(map);

  // Render the selected muscle group last so its highlight stroke stays cleanly on top
  const orderedKeys = keys.filter((k) => k !== selectedKey);
  if (keys.includes(selectedKey)) orderedKeys.push(selectedKey);

  const muscleGroupsHtml = orderedKeys
    .map((key) => {
      const band = getLoadBand(states[key]?.load || 0).level;
      const sel = selectedKey === key ? ' is-selected' : '';
      const label = escapeHtml(MUSCLES[key]?.label || key);
      const pathsHtml = map[key].map((d) => `<path d="${d}" />`).join('');
      return `<g class="muscle-group load-${band}${sel}" data-muscle="${key}" tabindex="0" role="button" aria-label="${label}">${pathsHtml}</g>`;
    })
    .join('\n      ');

  const detailsHtml = details
    .map((d) => `<path class="body-detail" d="${d}" />`)
    .join('');

  return `
    <svg class="body-svg" viewBox="0 0 300 620" role="img" aria-label="${side === 'front' ? 'Front' : 'Back'} body muscle map">
      <path class="body-silhouette" d="${BODY_SILHOUETTE_PATH}" />
      <g class="body-details" pointer-events="none">${detailsHtml}</g>
      ${muscleGroupsHtml}
    </svg>
  `;
}

export class FitnessMuscleView {
  constructor(container, { onLogMuscle, onEditEntry, onDeleteEntry, onSelectFilter }) {
    this.container = container;
    this.onLogMuscle = onLogMuscle || (() => {});
    this.onEditEntry = onEditEntry || (() => {});
    this.onDeleteEntry = onDeleteEntry || (() => {});
    this.onSelectFilter = onSelectFilter || (() => {});

    this.side = 'front';
    this.selectedMuscle = 'chest';
    this.entries = [];
  }

  render(entries) {
    this.entries = Array.isArray(entries) ? entries : [];
    const states = computeMuscleStates(this.entries);
    const active = states[this.selectedMuscle] || states.chest;
    const band = getLoadBand(active.load);

    const visibleMuscles = MUSCLE_ORDER.filter((k) => MUSCLES[k].views.includes(this.side));

    this.container.innerHTML = `
      <div class="fitness-body-grid">
        <!-- Left: Interactive Anatomical Body Map -->
        <div class="body-map-card">
          <div class="body-map-top">
            <h2 class="body-map-heading">Muscle Load Map</h2>
            <div class="body-side-toggle" role="tablist" aria-label="Body view">
              <button type="button" class="side-tab ${this.side === 'front' ? 'is-active' : ''}" data-side="front">Front</button>
              <button type="button" class="side-tab ${this.side === 'back' ? 'is-active' : ''}" data-side="back">Back</button>
            </div>
          </div>

          <div class="body-svg-stage">
            ${buildBodySvg(this.side, states, this.selectedMuscle)}
          </div>

          <div class="load-legend" aria-label="Muscle load legend">
            <span class="legend-item"><span class="legend-swatch load-fresh"></span>0% Fresh</span>
            <span class="legend-item"><span class="legend-swatch load-light"></span>1–34% Light</span>
            <span class="legend-item"><span class="legend-swatch load-medium"></span>35–69% Active</span>
            <span class="legend-item"><span class="legend-swatch load-high"></span>70%+ Heavy</span>
          </div>
        </div>

        <!-- Right: Selected Muscle Inspector + Quick Muscle Selector -->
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
                <span class="muscle-load-pct">${active.load}%</span>
                <span class="muscle-recovery-note">${escapeHtml(band.recovery)}</span>
              </div>
              <div class="progress-track progress-track-lg">
                <div class="progress-fill progress-fill-${band.level}" style="width: ${active.load}%"></div>
              </div>
            </div>

            <button type="button" class="btn btn-primary muscle-log-btn" id="logSelectedMuscleBtn">
              + Log ${escapeHtml(active.label)} Workout
            </button>

            <div class="muscle-sessions-section">
              <div class="muscle-sessions-title">Recent ${escapeHtml(active.label)} Logs</div>
              <div class="muscle-sessions-list" id="muscleSessionsList"></div>
            </div>
          </div>

          <!-- Quick Muscle Chips for Current Side -->
          <div class="muscle-quick-card">
            <div class="muscle-quick-title">${this.side === 'front' ? 'Front Muscles' : 'Back Muscles'}</div>
            <div class="muscle-quick-list">
              ${visibleMuscles
                .map((k) => {
                  const m = states[k];
                  const b = getLoadBand(m.load);
                  return `
                    <button type="button" class="muscle-quick-chip ${k === this.selectedMuscle ? 'is-active' : ''}" data-muscle-chip="${k}">
                      <span class="legend-swatch load-${b.level}"></span>
                      <span>${escapeHtml(m.label)}</span>
                      <span class="muscle-quick-pct">${m.load}%</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // Render recent sessions for selected muscle
    const listEl = this.container.querySelector('#muscleSessionsList');
    if (!active.sessions.length) {
      listEl.innerHTML = `<div class="muscle-sessions-empty">No ${escapeHtml(active.label.toLowerCase())} workouts logged yet.</div>`;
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
            <button type="button" class="btn btn-ghost btn-xs" data-m-edit>Edit</button>
            <button type="button" class="btn btn-danger-ghost btn-xs" data-m-del>Delete</button>
          </div>
        `;
        row.querySelector('[data-m-edit]').addEventListener('click', () => this.onEditEntry(entry));
        row.querySelector('[data-m-del]').addEventListener('click', () => this.onDeleteEntry(entry));
        listEl.appendChild(row);
      }
    }

    this.bindEvents();
  }

  selectMuscle(key) {
    if (!key || !MUSCLES[key]) return;
    this.selectedMuscle = key;
    this.onSelectFilter({ pillar: 'fitness', search: key });
    this.render(this.entries);
    const detailCard = this.container.querySelector('.muscle-detail-card');
    if (detailCard) {
      detailCard.classList.remove('is-switched');
      void detailCard.offsetWidth;
      detailCard.classList.add('is-switched');
    }
  }

  bindEvents() {
    this.container.querySelectorAll('[data-side]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSide = btn.dataset.side;
        if (nextSide === this.side) return;
        this.side = nextSide;
        if (!MUSCLES[this.selectedMuscle]?.views.includes(this.side)) {
          this.selectedMuscle = this.side === 'front' ? 'chest' : 'back';
        }
        this.render(this.entries);
      });
    });

    this.container.querySelectorAll('[data-muscle]').forEach((el) => {
      const key = el.dataset.muscle;
      const select = () => this.selectMuscle(key);

      el.addEventListener('click', select);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    });

    this.container.querySelectorAll('[data-muscle-chip]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectMuscle(btn.dataset.muscleChip));
    });

    const logBtn = this.container.querySelector('#logSelectedMuscleBtn');
    if (logBtn) {
      logBtn.addEventListener('click', () => {
        const muscle = MUSCLES[this.selectedMuscle];
        if (muscle) this.onLogMuscle(muscle);
      });
    }
  }
}
