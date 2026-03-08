import express from 'express';
import {
  register,
  login,
  logout,
  getCurrentUser,
  updateSubscription,
  updateAvatar,
  verifyEmail,
  resendVerification,
} from '../controllers/authControllers.js';
import authenticateToken from '../helpers/authenticateToken.js';
import upload from '../helpers/upload.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', authenticateToken, logout);
authRouter.get('/current', authenticateToken, getCurrentUser);
authRouter.patch('/subscription', authenticateToken, updateSubscription);
authRouter.patch('/avatars', authenticateToken, upload.single('avatar'), updateAvatar);
authRouter.get('/verify/:verificationToken', verifyEmail);
authRouter.post('/verify', resendVerification);

export default authRouter;
