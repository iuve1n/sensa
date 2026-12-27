import { Router } from 'express';
import {
  listEntries,
  getEntry,
  createEntryHandler,
  updateEntryHandler,
  deleteEntryHandler,
} from '../controllers/entries.controller.js';
import { validateId } from '../middleware/validateId.js';

const router = Router();

router.get('/', listEntries);
router.get('/:id', validateId, getEntry);
router.post('/', createEntryHandler);
router.patch('/:id', validateId, updateEntryHandler);
router.delete('/:id', validateId, deleteEntryHandler);

export default router;
