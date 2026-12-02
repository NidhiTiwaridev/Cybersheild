import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { Request, Response } from 'express';
import { signAuthToken, type AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import { AuditLogModel, NotificationModel, UserModel } from '../models/store.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isEnvAdminConfigured(): boolean {
  const passcode = process.env.ADMIN_PASSCODE?.trim();
  return Boolean(passcode && passcode.length >= 6);
}

export const authController = {
  getBootstrapStatus(_req: Request, res: Response): void {
    res.json({
      adminConfigured: UserModel.hasAdmin() || isEnvAdminConfigured(),
      usingEnvPasscode: isEnvAdminConfigured()
    });
  },

  async claimAdmin(req: Request, res: Response): Promise<void> {
    if (isEnvAdminConfigured()) {
      res.status(403).json({
        error: 'Administrator credentials are configured via server environment variables.'
      });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Please enter a valid administrator name (2-80 characters).' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    if (UserModel.hasAdmin()) {
      res.status(409).json({ error: 'An administrator account has already been claimed.' });
      return;
    }
    if (UserModel.findByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date().toISOString();
    const adminUser = UserModel.create({
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash,
      role: 'admin',
      status: 'active',
      createdAt: now,
      lastLoginAt: now
    });

    AuditLogModel.record({
      actorId: adminUser.id,
      actorEmail: adminUser.email,
      actorRole: adminUser.role,
      action: 'ADMIN_BOOTSTRAP_CLAIMED',
      targetType: 'user',
      targetId: adminUser.id,
      outcome: 'success',
      details: 'Initial administrator account claimed via first-run setup.'
    });

    const token = signAuthToken({
      sub: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: 'admin'
    });

    res.status(201).json({
      token,
      user: {
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        status: adminUser.status,
        createdAt: adminUser.createdAt
      }
    });
  },

  async register(req: Request, res: Response): Promise<void> {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }
    if (UserModel.findByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    const newUser = UserModel.create({
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash,
      role: 'user',
      status: 'active',
      createdAt: now,
      lastLoginAt: now
    });

    NotificationModel.create({
      id: `ntf-${crypto.randomUUID()}`,
      userId: newUser.id,
      title: 'Welcome to CyberShield Protected Workspace',
      message: 'You can now save scan reports, preserve suspicious artifacts in the Evidence Vault, and file security incidents.',
      category: 'system',
      readBy: [],
      createdAt: now
    });

    AuditLogModel.record({
      actorId: newUser.id,
      actorEmail: newUser.email,
      actorRole: newUser.role,
      action: 'USER_REGISTERED',
      targetType: 'user',
      targetId: newUser.id,
      outcome: 'success',
      details: 'New registered user account created.'
    });

    const token = signAuthToken({
      sub: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role
    });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
        createdAt: newUser.createdAt
      }
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envAdminEmail = (process.env.ADMIN_EMAIL?.trim() || 'admin@cybershield.local').toLowerCase();
    if (envPasscode && envPasscode.length >= 6 && email === envAdminEmail) {
      const a = Buffer.from(password);
      const b = Buffer.from(envPasscode);
      const matches = a.length === b.length && crypto.timingSafeEqual(a, b);
      if (matches) {
        AuditLogModel.record({
          actorId: 'env-admin',
          actorEmail: envAdminEmail,
          actorRole: 'admin',
          action: 'AUTH_LOGIN',
          targetType: 'session',
          targetId: 'env-admin',
          outcome: 'success',
          details: 'Environment administrator authenticated.'
        });
        const token = signAuthToken({
          sub: 'env-admin',
          email: envAdminEmail,
          name: 'Security Administrator',
          role: 'admin'
        });
        res.json({
          token,
          user: {
            id: 'env-admin',
            name: 'Security Administrator',
            email: envAdminEmail,
            role: 'admin',
            status: 'active'
          }
        });
        return;
      }
    }

    const user = UserModel.findByEmail(email);
    if (!user) {
      AuditLogModel.record({
        actorId: 'anonymous',
        actorEmail: email,
        actorRole: 'unknown',
        action: 'AUTH_LOGIN_FAILED',
        targetType: 'session',
        targetId: email,
        outcome: 'denied',
        details: 'Login failed: account not found.'
      });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (user.status === 'suspended') {
      AuditLogModel.record({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'AUTH_LOGIN_SUSPENDED',
        targetType: 'user',
        targetId: user.id,
        outcome: 'denied',
        details: 'Suspended account attempted sign-in.'
      });
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      AuditLogModel.record({
        actorId: user.id,
        actorEmail: user.email,
        actorRole: user.role,
        action: 'AUTH_LOGIN_FAILED',
        targetType: 'user',
        targetId: user.id,
        outcome: 'denied',
        details: 'Invalid password attempt.'
      });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    UserModel.updateById(user.id, { lastLoginAt: new Date().toISOString() });

    AuditLogModel.record({
      actorId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'AUTH_LOGIN',
      targetType: 'user',
      targetId: user.id,
      outcome: 'success',
      details: `Signed in as ${user.role}.`
    });

    const token = signAuthToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt
      }
    });
  },

  getMe(req: AuthenticatedRequest, res: Response): void {
    res.json({ user: req.authUser });
  }
};
