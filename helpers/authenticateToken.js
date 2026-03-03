import jwt from 'jsonwebtoken';
import HttpError from './HttpError.js';
import { User } from '../db/models.js';

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw HttpError(401, 'Not authorized');
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key');

    const user = await User.findByPk(decoded.id);

    if (!user || user.token !== token) {
      throw HttpError(401, 'Not authorized');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.status) {
      next(error);
    } else {
      next(HttpError(401, 'Not authorized'));
    }
  }
};

export default authenticateToken;
