import express from 'express';
import {
  getTestCases,
  runTestCases,
  getEntityNetwork,
  getAuditLogs
} from '../controllers/forensicsController.js';

const router = express.Router();

router.get('/test-cases', getTestCases);
router.post('/test-cases/run', runTestCases);
router.get('/network', getEntityNetwork);
router.get('/audit-logs', getAuditLogs);

export default router;
