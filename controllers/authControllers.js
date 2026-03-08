import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import gravatar from 'gravatar';
import path from 'path';
import fs from 'fs/promises';
import { nanoid } from 'nanoid';
import { User } from '../db/models.js';
import HttpError from '../helpers/HttpError.js';
import sendEmail from '../helpers/sendEmail.js';
import { registerSchema, loginSchema, updateSubscriptionSchema, resendVerificationSchema } from '../schemas/authSchemas.js';

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

export const register = async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);

    if (error) {
      throw HttpError(400, error.message);
    }

    const { email, password } = value;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw HttpError(409, 'Email in use');
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Generate avatar URL using gravatar
    const avatarURL = gravatar.url(email, { s: '250', d: 'retro' }, true);

    // Generate verification token
    const verificationToken = nanoid();

    // Create new user
    const newUser = await User.create({
      email,
      password: hashedPassword,
      avatarURL,
      verificationToken,
    });

    // Send verification email
    const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
    await sendEmail({
      to: email,
      subject: 'Email verification',
      html: `<p>Please verify your email by clicking the link below:</p>
             <a href="${BASE_URL}/api/auth/verify/${verificationToken}">Verify email</a>`,
    });

    res.status(201).json({
      user: {
        email: newUser.email,
        subscription: newUser.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);

    if (error) {
      throw HttpError(400, error.message);
    }

    const { email, password } = value;

    // Find user by email
    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw HttpError(401, 'Email or password is wrong');
    }

    // Compare passwords
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      throw HttpError(401, 'Email or password is wrong');
    }

    // Check if email is verified
    if (!user.verify) {
      throw HttpError(401, 'Email not verified');
    }

    // Generate token
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

    // Save token to user
    await user.update({ token });

    res.status(200).json({
      token,
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    await user.update({ token: null });

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    res.status(200).json({
      email: user.email,
      subscription: user.subscription,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSubscription = async (req, res, next) => {
  try {
    const { error, value } = updateSubscriptionSchema.validate(req.body);

    if (error) {
      throw HttpError(400, error.message);
    }

    const user = req.user;

    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    await user.update({ subscription: value.subscription });

    res.status(200).json({
      email: user.email,
      subscription: user.subscription,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    const user = req.user;

    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    if (!req.file) {
      throw HttpError(400, 'File is required');
    }

    const { path: tempPath, originalname } = req.file;
    const extension = path.extname(originalname);
    const uniqueFilename = `${user.id}${extension}`;
    const avatarsDir = path.resolve('public', 'avatars');
    const destPath = path.join(avatarsDir, uniqueFilename);

    await fs.rename(tempPath, destPath);

    const avatarURL = `/avatars/${uniqueFilename}`;
    await user.update({ avatarURL });

    res.status(200).json({ avatarURL });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { verificationToken } = req.params;

    const user = await User.findOne({ where: { verificationToken } });

    if (!user) {
      throw HttpError(404, 'User not found');
    }

    await user.update({ verificationToken: null, verify: true });

    res.status(200).json({ message: 'Verification successful' });
  } catch (error) {
    next(error);
  }
};

export const resendVerification = async (req, res, next) => {
  try {
    const { error, value } = resendVerificationSchema.validate(req.body);

    if (error) {
      throw HttpError(400, error.message);
    }

    const { email } = value;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      throw HttpError(404, 'User not found');
    }

    if (user.verify) {
      throw HttpError(400, 'Verification has already been passed');
    }

    const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
    await sendEmail({
      to: email,
      subject: 'Email verification',
      html: `<p>Please verify your email by clicking the link below:</p>
             <a href="${BASE_URL}/api/auth/verify/${user.verificationToken}">Verify email</a>`,
    });

    res.status(200).json({ message: 'Verification email sent' });
  } catch (error) {
    next(error);
  }
};
