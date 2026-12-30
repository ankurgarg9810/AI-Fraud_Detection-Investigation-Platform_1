import express from 'express';
import { getDemoAccounts, login, demoLogin, getMe, logout } from '../controllers/authController.js';

const router = express.Router();

router.get('/demo-accounts', getDemoAccounts);
router.post('/login', login);
router.post('/demo-login', demoLogin);
router.get('/me', getMe);
router.post('/logout', logout);

export default router;
