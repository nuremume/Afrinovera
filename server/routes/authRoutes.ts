import { Router } from 'express';
import { z } from 'zod';
import {
  authenticate,
  generateEntityId,
  generateRandomToken,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifyPlainPasscodeConstantTime,
} from '../security.ts';
import {
  appendAuditLog,
  getDb,
  recordConsent,
  recordEmailDispatch,
  saveDb,
} from '../store.ts';
import { authLimiter, resolvePermissions, validateBody } from '../shared.ts';

export function createAuthRouter() {
  const router = Router();

  router.get('/admin-status', (_req, res) => {
    const db = getDb();
    const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      claimed: Boolean(db.adminClaim),
      envPasscodeActive,
      claimedEmailHint: db.adminClaim ? db.adminClaim.email : undefined,
    });
  });

  router.post(
    '/admin-claim',
    authLimiter,
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        password: z.string().min(8, 'Password must be at least 8 characters').max(128),
      })
    ),
    (req, res) => {
      const db = getDb();
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        return res.status(409).json({
          error: 'Administrator passcode is already configured via environment secrets.',
        });
      }
      if (db.adminClaim) {
        return res.status(409).json({
          error: 'Administrator account has already been claimed.',
        });
      }

      const email = req.body.email.toLowerCase();
      db.adminClaim = {
        email,
        fullName: req.body.fullName,
        passwordHash: hashPassword(req.body.password),
        claimedAt: new Date().toISOString(),
      };
      appendAuditLog(db, {
        actorName: req.body.fullName,
        action: 'ADMIN_ACCOUNT_CLAIMED',
        entityType: 'AdminConfig',
        entityId: 'super-admin',
        summary: `Initial Super Administrator claimed for ${email}`,
      });
      saveDb(db);

      const roles = ['SUPER_ADMIN'];
      const permissions = resolvePermissions(roles);
      const token = signSessionToken({
        userId: 'super-admin',
        email,
        fullName: req.body.fullName,
        roles,
        permissions,
      });

      res.status(201).json({
        token,
        user: {
          id: 'super-admin',
          email,
          fullName: req.body.fullName,
          roles,
          emailVerified: true,
          mfaEnabled: false,
        },
      });
    }
  );

  router.post(
    '/admin-login',
    authLimiter,
    validateBody(
      z.object({
        email: z.string().trim().email().optional(),
        password: z.string().min(1),
      })
    ),
    (req, res) => {
      const db = getDb();
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const inputEmail = req.body.email?.toLowerCase();

      if (envPasscode) {
        if (!verifyPlainPasscodeConstantTime(req.body.password, envPasscode)) {
          appendAuditLog(db, {
            actorName: inputEmail || 'Unknown Administrator',
            action: 'AUTH_LOGIN_FAILED',
            entityType: 'AdminConfig',
            entityId: 'super-admin',
            summary: `Failed administrator login attempt (${inputEmail || 'env-passcode'})`,
          });
          saveDb(db);
          return res.status(401).json({ error: 'Invalid administrator passcode' });
        }
        const email = inputEmail || db.settings.primaryEmail;
        const roles = ['SUPER_ADMIN'];
        appendAuditLog(db, {
          actorName: 'AFRINOVERA Administrator',
          action: 'ADMIN_LOGIN',
          entityType: 'AdminConfig',
          entityId: 'super-admin',
          summary: `Administrator signed in (${email})`,
        });
        saveDb(db);
        const token = signSessionToken({
          userId: 'super-admin',
          email,
          fullName: 'AFRINOVERA Administrator',
          roles,
          permissions: resolvePermissions(roles),
        });
        return res.json({
          token,
          user: {
            id: 'super-admin',
            email,
            fullName: 'AFRINOVERA Administrator',
            roles,
            emailVerified: true,
            mfaEnabled: false,
          },
        });
      }

      // Check claimed super admin OR staff user with non-CLIENT role
      if (db.adminClaim && (!inputEmail || inputEmail === db.adminClaim.email)) {
        if (!verifyPassword(req.body.password, db.adminClaim.passwordHash)) {
          appendAuditLog(db, {
            actorName: inputEmail || db.adminClaim.email,
            action: 'AUTH_LOGIN_FAILED',
            entityType: 'AdminConfig',
            entityId: 'super-admin',
            summary: `Failed Super Admin login attempt for ${inputEmail || db.adminClaim.email}`,
          });
          saveDb(db);
          return res.status(401).json({ error: 'Invalid administrator credentials' });
        }
        const roles = ['SUPER_ADMIN'];
        appendAuditLog(db, {
          actorName: db.adminClaim.fullName,
          action: 'ADMIN_LOGIN',
          entityType: 'AdminConfig',
          entityId: 'super-admin',
          summary: `Super Administrator signed in (${db.adminClaim.email})`,
        });
        saveDb(db);
        const token = signSessionToken({
          userId: 'super-admin',
          email: db.adminClaim.email,
          fullName: db.adminClaim.fullName,
          roles,
          permissions: resolvePermissions(roles),
        });
        return res.json({
          token,
          user: {
            id: 'super-admin',
            email: db.adminClaim.email,
            fullName: db.adminClaim.fullName,
            roles,
            emailVerified: true,
            mfaEnabled: false,
          },
        });
      }

      const staffUser = inputEmail
        ? db.users.find((u) => u.email === inputEmail && u.roles.some((r) => r !== 'CLIENT'))
        : undefined;

      if (staffUser && verifyPassword(req.body.password, staffUser.passwordHash)) {
        if (staffUser.status === 'SUSPENDED') {
          return res.status(403).json({ error: 'Staff account is suspended.' });
        }
        appendAuditLog(db, {
          actorName: staffUser.fullName,
          action: 'ADMIN_LOGIN',
          entityType: 'User',
          entityId: staffUser.id,
          summary: `Staff member signed in (${staffUser.email} · ${staffUser.roles.join(',')})`,
        });
        saveDb(db);
        const token = signSessionToken({
          userId: staffUser.id,
          email: staffUser.email,
          fullName: staffUser.fullName,
          roles: staffUser.roles,
          permissions: resolvePermissions(staffUser.roles),
        });
        return res.json({
          token,
          user: {
            id: staffUser.id,
            email: staffUser.email,
            fullName: staffUser.fullName,
            roles: staffUser.roles,
            emailVerified: staffUser.emailVerified,
            mfaEnabled: staffUser.mfaEnabled,
          },
        });
      }

      if (!db.adminClaim && db.users.every((u) => u.roles.every((r) => r === 'CLIENT'))) {
        return res.status(403).json({
          error: 'No administrator configured yet. Complete first-run setup first.',
        });
      }

      appendAuditLog(db, {
        actorName: inputEmail || 'Unknown',
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'AdminConfig',
        entityId: 'admin-login',
        summary: `Failed staff/admin login attempt (${inputEmail || 'no-email'})`,
      });
      saveDb(db);
      return res.status(401).json({ error: 'Invalid administrator credentials' });
    }
  );

  router.post(
    '/register',
    authLimiter,
    validateBody(
      z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(160),
        phone: z.string().trim().max(40).optional(),
        country: z.string().trim().max(100).optional(),
        organizationName: z.string().trim().max(150).optional(),
        password: z.string().min(8, 'Password must be at least 8 characters').max(128),
        consentAccepted: z.boolean().optional(),
      })
    ),
    (req, res) => {
      const db = getDb();
      const email = req.body.email.toLowerCase();
      if (db.users.some((u) => u.email === email)) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }

      const user = {
        id: generateEntityId('usr'),
        email,
        fullName: req.body.fullName,
        phone: req.body.phone,
        country: req.body.country || 'Ethiopia',
        organizationName: req.body.organizationName,
        passwordHash: hashPassword(req.body.password),
        roles: ['CLIENT'],
        status: 'ACTIVE' as const,
        emailVerified: false,
        mfaEnabled: false,
        createdAt: new Date().toISOString(),
      };

      const verifyToken = generateRandomToken(20);
      db.verificationTokens.unshift({
        token: verifyToken,
        userId: user.id,
        email: user.email,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });

      db.users.push(user);
      for (const sr of db.serviceRequests) {
        if (!sr.clientUserId && sr.email.toLowerCase() === email) {
          sr.clientUserId = user.id;
        }
      }
      for (const q of db.quotations) {
        if (!q.clientUserId && q.clientEmail?.toLowerCase() === email) {
          q.clientUserId = user.id;
        }
      }

      if (req.body.consentAccepted) {
        recordConsent(db, email, 'ACCOUNT_REGISTRATION', true);
      }
      recordEmailDispatch(db, email, 'Verify Your AFRINOVERA Client Portal Email', 'email-verification');
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'CLIENT_REGISTERED',
        entityType: 'User',
        entityId: user.id,
        summary: `Client registered: ${email}`,
      });
      saveDb(db);

      const token = signSessionToken({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
        permissions: resolvePermissions(user.roles),
      });

      res.status(201).json({
        token,
        verificationToken: verifyToken,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          country: user.country,
          organizationName: user.organizationName,
          roles: user.roles,
          emailVerified: user.emailVerified,
          mfaEnabled: user.mfaEnabled,
        },
      });
    }
  );

  router.post(
    '/login',
    authLimiter,
    validateBody(
      z.object({
        email: z.string().trim().email(),
        password: z.string().min(1),
      })
    ),
    (req, res) => {
      const db = getDb();
      const email = req.body.email.toLowerCase();
      const user = db.users.find((u) => u.email === email);

      if (!user || !verifyPassword(req.body.password, user.passwordHash)) {
        appendAuditLog(db, {
          actorName: email,
          action: 'AUTH_LOGIN_FAILED',
          entityType: 'User',
          entityId: user?.id || 'unknown',
          summary: `Failed client login attempt for ${email}`,
        });
        saveDb(db);
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      if (user.status === 'SUSPENDED') {
        appendAuditLog(db, {
          actorName: email,
          action: 'AUTH_LOGIN_BLOCKED',
          entityType: 'User',
          entityId: user.id,
          summary: `Suspended account login blocked for ${email}`,
        });
        saveDb(db);
        return res.status(403).json({ error: 'Account suspended. Contact AFRINOVERA support.' });
      }

      appendAuditLog(db, {
        actorName: user.fullName,
        action: user.roles.some((r) => r !== 'CLIENT') ? 'STAFF_LOGIN' : 'CLIENT_LOGIN',
        entityType: 'User',
        entityId: user.id,
        summary: `Account signed in (${email})`,
      });
      saveDb(db);

      const token = signSessionToken({
        userId: user.id,
        email: user.email,
        fullName: user.fullName,
        roles: user.roles,
        permissions: resolvePermissions(user.roles),
      });

      res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
          country: user.country,
          organizationName: user.organizationName,
          roles: user.roles,
          emailVerified: user.emailVerified,
          mfaEnabled: user.mfaEnabled,
        },
      });
    }
  );

  router.post('/verify-email', authLimiter, validateBody(z.object({ token: z.string().min(10) })), (req, res) => {
    const db = getDb();
    const record = db.verificationTokens.find((t) => t.token === req.body.token);
    if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Verification link is invalid or expired.' });
    }
    const user = db.users.find((u) => u.id === record.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.emailVerified = true;
    db.verificationTokens = db.verificationTokens.filter((t) => t.token !== req.body.token);
    appendAuditLog(db, {
      actorName: user.fullName,
      action: 'AUTH_EMAIL_VERIFIED',
      entityType: 'User',
      entityId: user.id,
      summary: `Email verified for ${user.email}`,
    });
    saveDb(db);
    res.json({ verified: true, email: user.email });
  });

  router.post('/resend-verification', authenticate, (req, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.auth!.userId);
    if (!user) return res.status(404).json({ error: 'Account not found' });
    const verifyToken = generateRandomToken(20);
    db.verificationTokens.unshift({
      token: verifyToken,
      userId: user.id,
      email: user.email,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
    recordEmailDispatch(db, user.email, 'Email Verification Token', 'email-verification');
    saveDb(db);
    res.json({ sent: true, verificationToken: verifyToken });
  });

  router.post(
    '/forgot-password',
    authLimiter,
    validateBody(z.object({ email: z.string().trim().email() })),
    (req, res) => {
      const db = getDb();
      const email = req.body.email.toLowerCase();
      const user = db.users.find((u) => u.email === email);
      let issuedToken: string | undefined;
      if (user) {
        issuedToken = generateRandomToken(16);
        db.passwordResetTokens.unshift({
          token: issuedToken,
          userId: user.id,
          email: user.email,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        });
        recordEmailDispatch(db, user.email, 'AFRINOVERA Password Reset Request', 'password-reset');
        appendAuditLog(db, {
          actorName: user.fullName,
          action: 'AUTH_PASSWORD_RESET_REQUESTED',
          entityType: 'User',
          entityId: user.id,
          summary: `Password reset requested for ${user.email}`,
        });
        saveDb(db);
      }
      res.json({
        message: 'If an account matches that email, a password reset token has been issued.',
        resetToken: issuedToken,
      });
    }
  );

  router.post(
    '/reset-password',
    authLimiter,
    validateBody(
      z.object({
        token: z.string().min(10),
        newPassword: z.string().min(8).max(128),
      })
    ),
    (req, res) => {
      const db = getDb();
      const record = db.passwordResetTokens.find((t) => t.token === req.body.token);
      if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
        return res.status(400).json({ error: 'Password reset token is invalid or expired.' });
      }
      const user = db.users.find((u) => u.id === record.userId);
      if (!user) return res.status(404).json({ error: 'Account not found.' });
      user.passwordHash = hashPassword(req.body.newPassword);
      db.passwordResetTokens = db.passwordResetTokens.filter((t) => t.token !== req.body.token);
      appendAuditLog(db, {
        actorName: user.fullName,
        action: 'AUTH_PASSWORD_RESET_COMPLETED',
        entityType: 'User',
        entityId: user.id,
        summary: `Password reset completed for ${user.email}`,
      });
      saveDb(db);
      res.json({ reset: true });
    }
  );

  router.post('/logout', authenticate, (req, res) => {
    const db = getDb();
    appendAuditLog(db, {
      actorName: req.auth!.fullName,
      action: 'AUTH_LOGOUT',
      entityType: 'Session',
      entityId: req.auth!.userId,
      summary: `${req.auth!.email} signed out`,
    });
    saveDb(db);
    res.json({ loggedOut: true });
  });

  router.get('/me', authenticate, (req, res) => {
    const db = getDb();
    const userRecord = db.users.find((u) => u.id === req.auth!.userId);
    res.json({
      user: {
        id: req.auth!.userId,
        email: req.auth!.email,
        fullName: req.auth!.fullName,
        phone: userRecord?.phone,
        country: userRecord?.country,
        organizationName: userRecord?.organizationName,
        roles: req.auth!.roles,
        permissions: req.auth!.permissions,
        emailVerified: userRecord ? userRecord.emailVerified : true,
        mfaEnabled: userRecord ? userRecord.mfaEnabled : false,
      },
    });
  });

  return router;
}
