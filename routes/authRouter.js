import express from 'express';
import {
  register,
  login,
  logout,
  getCurrentUser,
  updateSubscription,
} from '../controllers/authControllers.js';
import authenticateToken from '../helpers/authenticateToken.js';

const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', authenticateToken, logout);
authRouter.get('/current', authenticateToken, getCurrentUser);
authRouter.patch('/subscription', authenticateToken, updateSubscription);

export default authRouter;
