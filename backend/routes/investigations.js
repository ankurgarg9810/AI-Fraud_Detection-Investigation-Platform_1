import express from 'express';
import {
  getInvestigations,
  getInvestigationById,
  createInvestigation,
  updateInvestigation,
  addInvestigationNote
} from '../controllers/investigationsController.js';

const router = express.Router();

router.get('/', getInvestigations);
router.get('/:id', getInvestigationById);
router.post('/', createInvestigation);
router.put('/:id', updateInvestigation);
router.post('/:id/notes', addInvestigationNote);

export default router;
