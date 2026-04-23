import express from 'express';
import userController from '../controller/user-controller.js';
import authMiddleware from '../middleware/auth-middleware.js';

const router = express.Router();

router.post('/register', userController.register);
router.post('/login', userController.login);
router.post('/login-2fa', userController.verifyTwoFactor);
router.post('/logout', userController.logout);
router.get('/refresh', userController.refresh);
router.get('/users', authMiddleware, userController.getUsers);
router.post('/send-otp', userController.sendOtp);
router.post('/verify-otp', userController.verifyOtp);

export default router;
