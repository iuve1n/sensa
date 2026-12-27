import {
  getAllEntries,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry,
} from '../models/entries.model.js';

const VALID_PILLARS = ['health', 'fitness', 'nutrition', 'learning'];

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

function validateCreate(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object';
  }

  if (!VALID_PILLARS.includes(body.pillar)) {
    return `pillar must be one of: ${VALID_PILLARS.join(', ')}`;
  }

  if (!isNonEmptyString(body.category)) {
    return 'category is required and must be a non-empty string';
  }

  if (!isNonEmptyString(body.title)) {
    return 'title is required and must be a non-empty string';
  }

  if (typeof body.value !== 'number' || Number.isNaN(body.value) || body.value <= 0) {
    return 'value is required and must be a positive number';
  }

  if (!isNonEmptyString(body.unit)) {
    return 'unit is required and must be a non-empty string';
  }

  if (body.rating !== undefined && body.rating !== null) {
    if (typeof body.rating !== 'number' || Number.isNaN(body.rating) || body.rating < 1 || body.rating > 5) {
      return 'rating must be a number between 1 and 5';
    }
  }

  return null;
}

function validateUpdate(body) {
  if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
    return 'Provide at least one field to update';
  }

  if (body.pillar !== undefined && !VALID_PILLARS.includes(body.pillar)) {
    return `pillar must be one of: ${VALID_PILLARS.join(', ')}`;
  }

  if (body.category !== undefined && !isNonEmptyString(body.category)) {
    return 'category must be a non-empty string';
  }

  if (body.title !== undefined && !isNonEmptyString(body.title)) {
    return 'title must be a non-empty string';
  }

  if (body.value !== undefined) {
    if (typeof body.value !== 'number' || Number.isNaN(body.value) || body.value <= 0) {
      return 'value must be a positive number';
    }
  }

  if (body.unit !== undefined && !isNonEmptyString(body.unit)) {
    return 'unit must be a non-empty string';
  }

  if (body.rating !== undefined && body.rating !== null) {
    if (typeof body.rating !== 'number' || Number.isNaN(body.rating) || body.rating < 1 || body.rating > 5) {
      return 'rating must be a number between 1 and 5';
    }
  }

  return null;
}

export function listEntries(req, res) {
  const { pillar, category, search, limit } = req.query;
  const data = getAllEntries({ pillar, category, search, limit });
  return res.status(200).json(data);
}

export function getEntry(req, res) {
  const id = Number(req.params.id);
  const entry = getEntryById(id);
  if (!entry) {
    return res.status(404).json({ error: 'Entry not found' });
  }
  return res.status(200).json(entry);
}

export function createEntryHandler(req, res) {
  const error = validateCreate(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const created = createEntry(req.body);
  return res.status(201).json(created);
}

export function updateEntryHandler(req, res) {
  const id = Number(req.params.id);
  const error = validateUpdate(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const updated = updateEntry(id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Entry not found' });
  }
  return res.status(200).json(updated);
}

export function deleteEntryHandler(req, res) {
  const id = Number(req.params.id);
  const deleted = deleteEntry(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Entry not found' });
  }
  return res.sendStatus(204);
}
