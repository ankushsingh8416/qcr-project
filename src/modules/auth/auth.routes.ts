import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/login', (req, res) => authController.login(req, res));
router.post('/qr/generate', authMiddleware, (req, res) => authController.generateQR(req, res));
router.post('/qr/generate-public', (req, res) => authController.generatePublicQR(req, res));
router.post('/qr/verify', (req, res) => authController.verifyQR(req, res));
router.get('/profile', authMiddleware, (req, res) => authController.getProfile(req, res));

export default router;
