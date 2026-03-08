import { jest } from '@jest/globals';

// Mock DB models
jest.unstable_mockModule('../db/models.js', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

// Mock sendEmail so no real SMTP calls happen
jest.unstable_mockModule('../helpers/sendEmail.js', () => ({
  default: jest.fn().mockResolvedValue(undefined),
}));

const { login } = await import('../controllers/authControllers.js');
const { User } = await import('../db/models.js');

import bcryptjs from 'bcryptjs';

describe('login controller', () => {
  let req, res, next;

  beforeEach(() => {
    req = {
      body: {
        email: 'test@example.com',
        password: 'password123',
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();

    jest.clearAllMocks();
  });

  test('should return status 200 on successful login', async () => {
    const hashedPassword = await bcryptjs.hash('password123', 10);

    User.findOne.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      password: hashedPassword,
      subscription: 'starter',
      verify: true,
      token: null,
      update: jest.fn().mockResolvedValue(true),
    });

    await login(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('should return a token on successful login', async () => {
    const hashedPassword = await bcryptjs.hash('password123', 10);

    User.findOne.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      password: hashedPassword,
      subscription: 'starter',
      verify: true,
      token: null,
      update: jest.fn().mockResolvedValue(true),
    });

    await login(req, res, next);

    expect(res.json).toHaveBeenCalled();
    const responseBody = res.json.mock.calls[0][0];
    expect(responseBody).toHaveProperty('token');
    expect(typeof responseBody.token).toBe('string');
  });

  test('should return a user object with email and subscription as strings', async () => {
    const hashedPassword = await bcryptjs.hash('password123', 10);

    User.findOne.mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      password: hashedPassword,
      subscription: 'starter',
      verify: true,
      token: null,
      update: jest.fn().mockResolvedValue(true),
    });

    await login(req, res, next);

    const responseBody = res.json.mock.calls[0][0];
    expect(responseBody).toHaveProperty('user');
    expect(typeof responseBody.user.email).toBe('string');
    expect(typeof responseBody.user.subscription).toBe('string');
  });
});
