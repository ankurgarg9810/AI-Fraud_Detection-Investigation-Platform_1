import express from 'express';
import { predictFraud, getModelMetrics } from '../controllers/predictController.js';

const router = express.Router();

router.post('/', predictFraud);
router.get('/metrics', getModelMetrics);

export default router;
