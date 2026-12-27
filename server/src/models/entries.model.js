let nextId = 5;

const entries = [
  {
    id: 1,
    pillar: 'health',
    category: 'hydration',
    title: 'Morning water',
    value: 500,
    unit: 'ml',
    rating: 4,
    note: 'Right after waking up',
    loggedAt: '2026-12-27T08:15:00Z',
  },
  {
    id: 2,
    pillar: 'fitness',
    category: 'strength',
    title: 'Upper body workout',
    value: 45,
    unit: 'min',
    rating: 5,
    note: 'Chest, shoulders, and triceps',
    loggedAt: '2026-12-27T11:30:00Z',
  },
  {
    id: 3,
    pillar: 'nutrition',
    category: 'meal',
    title: 'Chicken rice bowl',
    value: 620,
    unit: 'kcal',
    rating: 4,
    note: 'High protein lunch after gym',
    loggedAt: '2026-12-27T13:10:00Z',
  },
  {
    id: 4,
    pillar: 'learning',
    category: 'study',
    title: 'Backend architecture reading',
    value: 60,
    unit: 'min',
    rating: 4,
    note: 'Routes, controllers, and middleware',
    loggedAt: '2026-12-27T16:00:00Z',
  },
];

export function getAllEntries({ pillar, category, search, limit } = {}) {
  let result = [...entries];

  if (pillar) {
    result = result.filter((entry) => entry.pillar === pillar);
  }

  if (category) {
    result = result.filter((entry) => entry.category === category);
  }

  if (search) {
    const query = search.toLowerCase();
    result = result.filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        (entry.note && entry.note.toLowerCase().includes(query))
    );
  }

  if (limit && Number(limit) > 0) {
    result = result.slice(0, Number(limit));
  }

  return result;
}

export function getEntryById(id) {
  return entries.find((entry) => entry.id === id) || null;
}

export function createEntry(data) {
  const newEntry = {
    id: nextId++,
    pillar: data.pillar,
    category: data.category,
    title: data.title,
    value: data.value,
    unit: data.unit,
    rating: data.rating ?? null,
    note: data.note ?? '',
    loggedAt: data.loggedAt || new Date().toISOString(),
  };

  entries.push(newEntry);
  return newEntry;
}

export function updateEntry(id, updates) {
  const entry = entries.find((item) => item.id === id);
  if (!entry) {
    return null;
  }

  const { id: _ignored, ...safeUpdates } = updates;
  Object.assign(entry, safeUpdates);
  return entry;
}

export function deleteEntry(id) {
  const index = entries.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }

  entries.splice(index, 1);
  return true;
}


export function updateEntry(id, updates) {
  const entry = entries.find((item) => item.id === id);
  if (!entry) {
    return null;
  }

  const { id: _ignored, ...safeUpdates } = updates;
  Object.assign(entry, safeUpdates);
  return entry;
}

export function deleteEntry(id) {
  const index = entries.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }

  entries.splice(index, 1);
  return true;
}