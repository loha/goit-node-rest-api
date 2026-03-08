import { jest } from '@jest/globals';

// ─── Mock DB models ────────────────────────────────────────────────────────────
jest.unstable_mockModule('../db/models.js', () => ({
  User: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
}));

// ─── Mock sendEmail so no real SMTP calls are made ────────────────────────────
jest.unstable_mockModule('../helpers/sendEmail.js', () => ({
  default: jest.fn().mockResolvedValue(undefined),
}));

// ─── Dynamic imports AFTER mocks are registered ───────────────────────────────
const { register, login, verifyEmail, resendVerification } = await import('../controllers/authControllers.js');
const { User } = await import('../db/models.js');
const { default: sendEmail } = await import('../helpers/sendEmail.js');

import bcryptjs from 'bcryptjs';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
};

beforeEach(() => jest.clearAllMocks());

// ══════════════════════════════════════════════════════════════════════════════
// register
// ══════════════════════════════════════════════════════════════════════════════
describe('register controller', () => {
  test('creates user and returns 201 with email + subscription', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({
      email: 'new@example.com',
      subscription: 'starter',
      verificationToken: 'token-abc',
    });

    const req = { body: { email: 'new@example.com', password: 'password123' } };
    const res = mockRes();
    const next = jest.fn();

    await register(req, res, next);

    expect(res.status).toHaveBeenCalledWith(201);
    const body = res.json.mock.calls[0][0];
    expect(body.user.email).toBe('new@example.com');
    expect(body.user.subscription).toBe('starter');
  });

  test('generates a verificationToken and saves it on the new user', async () => {
    User.findOne.mockResolvedValue(null);
    let capturedData;
    User.create.mockImplementation(async (data) => {
      capturedData = data;
      return { ...data, subscription: 'starter' };
    });

    const req = { body: { email: 'new@example.com', password: 'password123' } };
    await register(req, mockRes(), jest.fn());

    expect(capturedData).toHaveProperty('verificationToken');
    expect(typeof capturedData.verificationToken).toBe('string');
    expect(capturedData.verificationToken.length).toBeGreaterThan(0);
  });

  test('sends a verification email after registration', async () => {
    User.findOne.mockResolvedValue(null);
    let capturedToken;
    User.create.mockImplementation(async (data) => {
      capturedToken = data.verificationToken;
      return { email: data.email, subscription: 'starter', verificationToken: data.verificationToken };
    });

    const req = { body: { email: 'new@example.com', password: 'password123' } };
    await register(req, mockRes(), jest.fn());

    expect(sendEmail).toHaveBeenCalledTimes(1);
    const emailArg = sendEmail.mock.calls[0][0];
    expect(emailArg.to).toBe('new@example.com');
    expect(emailArg.html).toContain(capturedToken);
  });

  test('returns 409 when email is already in use', async () => {
    User.findOne.mockResolvedValue({ email: 'existing@example.com' });

    const req = { body: { email: 'existing@example.com', password: 'password123' } };
    const next = jest.fn();
    await register(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(409);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// login — email verification check
// ══════════════════════════════════════════════════════════════════════════════
describe('login controller — email verification', () => {
  test('returns 401 when user email is not verified', async () => {
    const hashed = await bcryptjs.hash('password123', 10);
    User.findOne.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      password: hashed,
      subscription: 'starter',
      verify: false,
      token: null,
      update: jest.fn(),
    });

    const req = { body: { email: 'user@example.com', password: 'password123' } };
    const next = jest.fn();
    await login(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(401);
    expect(next.mock.calls[0][0].message).toMatch(/not verified/i);
  });

  test('returns 200 and token when email is verified', async () => {
    const hashed = await bcryptjs.hash('password123', 10);
    User.findOne.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      password: hashed,
      subscription: 'starter',
      verify: true,
      token: null,
      update: jest.fn().mockResolvedValue(true),
    });

    const req = { body: { email: 'user@example.com', password: 'password123' } };
    const res = mockRes();
    await login(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body).toHaveProperty('token');
    expect(typeof body.token).toBe('string');
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// GET /auth/verify/:verificationToken
// ══════════════════════════════════════════════════════════════════════════════
describe('verifyEmail controller', () => {
  test('returns 200 and success message on valid token', async () => {
    const updateMock = jest.fn().mockResolvedValue(true);
    User.findOne.mockResolvedValue({
      verify: false,
      verificationToken: 'valid-token',
      update: updateMock,
    });

    const req = { params: { verificationToken: 'valid-token' } };
    const res = mockRes();
    await verifyEmail(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Verification successful' });
  });

  test('sets verificationToken to null and verify to true', async () => {
    const updateMock = jest.fn().mockResolvedValue(true);
    User.findOne.mockResolvedValue({
      verify: false,
      verificationToken: 'valid-token',
      update: updateMock,
    });

    const req = { params: { verificationToken: 'valid-token' } };
    await verifyEmail(req, mockRes(), jest.fn());

    expect(updateMock).toHaveBeenCalledWith({ verificationToken: null, verify: true });
  });

  test('returns 404 when token does not match any user', async () => {
    User.findOne.mockResolvedValue(null);

    const req = { params: { verificationToken: 'bad-token' } };
    const next = jest.fn();
    await verifyEmail(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(404);
    expect(next.mock.calls[0][0].message).toMatch(/not found/i);
  });
});

// ══════════════════════════════════════════════════════════════════════════════
// POST /auth/verify  (resend verification)
// ══════════════════════════════════════════════════════════════════════════════
describe('resendVerification controller', () => {
  test('returns 200 and sends email to unverified user', async () => {
    User.findOne.mockResolvedValue({
      email: 'user@example.com',
      verify: false,
      verificationToken: 'resend-token',
    });

    const req = { body: { email: 'user@example.com' } };
    const res = mockRes();
    await resendVerification(req, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'Verification email sent' });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    const emailArg = sendEmail.mock.calls[0][0];
    expect(emailArg.to).toBe('user@example.com');
    expect(emailArg.html).toContain('resend-token');
  });

  test('returns 400 when user is already verified', async () => {
    User.findOne.mockResolvedValue({
      email: 'user@example.com',
      verify: true,
      verificationToken: null,
    });

    const req = { body: { email: 'user@example.com' } };
    const next = jest.fn();
    await resendVerification(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(400);
    expect(next.mock.calls[0][0].message).toMatch(/already been passed/i);
  });

  test('returns 400 when email field is missing', async () => {
    const req = { body: {} };
    const next = jest.fn();
    await resendVerification(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(400);
  });

  test('returns 404 when email does not belong to any user', async () => {
    User.findOne.mockResolvedValue(null);

    const req = { body: { email: 'nobody@example.com' } };
    const next = jest.fn();
    await resendVerification(req, mockRes(), next);

    expect(next).toHaveBeenCalled();
    expect(next.mock.calls[0][0].status).toBe(404);
  });

  test('does NOT send email when user is already verified', async () => {
    User.findOne.mockResolvedValue({
      email: 'user@example.com',
      verify: true,
      verificationToken: null,
    });

    const req = { body: { email: 'user@example.com' } };
    await resendVerification(req, mockRes(), jest.fn());

    expect(sendEmail).not.toHaveBeenCalled();
  });
});
