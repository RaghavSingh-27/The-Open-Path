import { describe, expect, it } from 'vitest';
import jwt from 'jsonwebtoken';
import {
  hashPassword,
  signAccessToken,
  verifyPassword,
} from '../src/services/authService.js';
import { env } from '../src/config/environment.js';
import { adminMiddleware } from '../src/middleware/adminMiddleware.js';

describe('Auth utilities and authorization middleware', () => {
  it('hashes and verifies passwords with bcrypt without plaintext leakage', async () => {
    const plain = 'PathAble2026!';
    const hash = await hashPassword(plain);

    expect(hash).not.toBe(plain);
    expect(hash.startsWith('$2')).toBe(true);
    expect(await verifyPassword(plain, hash)).toBe(true);
    expect(await verifyPassword('wrong-pass', hash)).toBe(false);
  });

  it('signs JWT containing sub and role claims', () => {
    const token = signAccessToken({ _id: 'user-123', role: 'user' });
    const decoded = jwt.verify(token, env.JWT_SECRET);

    expect(decoded.sub).toBe('user-123');
    expect(decoded.role).toBe('user');
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
  });

  it('enforces admin role in adminMiddleware', () => {
    const nextRegular = (err) => {
      expect(err).toBeDefined();
      expect(err.status).toBe(403);
      expect(err.code).toBe('FORBIDDEN');
    };
    adminMiddleware({ user: { role: 'user' } }, {}, nextRegular);

    let adminPassed = false;
    adminMiddleware({ user: { role: 'admin' } }, {}, (err) => {
      adminPassed = !err;
    });
    expect(adminPassed).toBe(true);
  });
});
