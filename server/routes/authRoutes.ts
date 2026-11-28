import { Router } from 'express';
import { z } from 'zod';
import { getRepositories, type AfrinoveraRepositories } from '../repositories/index.ts';
import {
  authenticate,
  generateRandomToken,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifyPlainPasscodeConstantTime,
} from '../security.ts';
import { authLimiter, resolvePermissions, sendRepositoryError, validateBody } from '../shared.ts';

export function createAuthRouter(repos: AfrinoveraRepositories = getRepositories()): Router {
  const router = Router();

  router.get('/admin-status', (_req, res) => {
    const adminClaim = repos.auth.getAdminClaim();
    const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({
      claimed: Boolean(adminClaim),
      envPasscodeActive,
      claimedEmailHint: adminClaim ? adminClaim.email : undefined,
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
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode) {
        return res.status(409).json({
          error: 'Administrator passcode is already configured via environment secrets.',
        });
      }
      if (repos.auth.getAdminClaim()) {
        return res.status(409).json({
          error: 'Administrator account has already been claimed.',
        });
      }

      const email = req.body.email.toLowerCase();
      repos.auth.claimAdmin({
        email,
        fullName: req.body.fullName,
        passwordHash: hashPassword(req.body.password),
      });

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
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const inputEmail = req.body.email?.toLowerCase();
      const adminClaim = repos.auth.getAdminClaim();

      if (envPasscode) {
        if (!verifyPlainPasscodeConstantTime(req.body.password, envPasscode)) {
          repos.auth.logAuthEvent({
            actorName: inputEmail || 'Unknown Administrator',
            action: 'AUTH_LOGIN_FAILED',
            entityType: 'AdminConfig',
            entityId: 'super-admin',
            summary: `Failed administrator login attempt (${inputEmail || 'env-passcode'})`,
          });
          return res.status(401).json({ error: 'Invalid administrator passcode' });
        }
        const email = inputEmail || repos.catalog.getSettings().primaryEmail;
        const roles = ['SUPER_ADMIN'];
        repos.auth.logAuthEvent({
          actorName: 'AFRINOVERA Administrator',
          action: 'ADMIN_LOGIN',
          entityType: 'AdminConfig',
          entityId: 'super-admin',
          summary: `Administrator signed in (${email})`,
        });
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

      if (adminClaim && (!inputEmail || inputEmail === adminClaim.email)) {
        if (!verifyPassword(req.body.password, adminClaim.passwordHash)) {
          repos.auth.logAuthEvent({
            actorName: inputEmail || adminClaim.email,
            action: 'AUTH_LOGIN_FAILED',
            entityType: 'AdminConfig',
            entityId: 'super-admin',
            summary: `Failed Super Admin login attempt for ${inputEmail || adminClaim.email}`,
          });
          return res.status(401).json({ error: 'Invalid administrator credentials' });
        }
        const roles = ['SUPER_ADMIN'];
        repos.auth.logAuthEvent({
          actorName: adminClaim.fullName,
          action: 'ADMIN_LOGIN',
          entityType: 'AdminConfig',
          entityId: 'super-admin',
          summary: `Super Administrator signed in (${adminClaim.email})`,
        });
        const token = signSessionToken({
          userId: 'super-admin',
          email: adminClaim.email,
          fullName: adminClaim.fullName,
          roles,
          permissions: resolvePermissions(roles),
        });
        return res.json({
          token,
          user: {
            id: 'super-admin',
            email: adminClaim.email,
            fullName: adminClaim.fullName,
            roles,
            emailVerified: true,
            mfaEnabled: false,
          },
        });
      }

      const staffUser = inputEmail ? repos.auth.findStaffUserByEmail(inputEmail) : undefined;

      if (staffUser && verifyPassword(req.body.password, staffUser.passwordHash)) {
        if (staffUser.status === 'SUSPENDED') {
          return res.status(403).json({ error: 'Staff account is suspended.' });
        }
        repos.auth.logAuthEvent({
          actorName: staffUser.fullName,
          action: 'ADMIN_LOGIN',
          entityType: 'User',
          entityId: staffUser.id,
          summary: `Staff member signed in (${staffUser.email} · ${staffUser.roles.join(',')})`,
        });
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

      if (!adminClaim && !repos.auth.hasAnyStaffUser()) {
        return res.status(403).json({
          error: 'No administrator configured yet. Complete first-run setup first.',
        });
      }

      repos.auth.logAuthEvent({
        actorName: inputEmail || 'Unknown',
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'AdminConfig',
        entityId: 'admin-login',
        summary: `Failed staff/admin login attempt (${inputEmail || 'no-email'})`,
      });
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
      try {
        const verificationToken = generateRandomToken(20);
        const user = repos.auth.registerClientUser({
          email: req.body.email,
          fullName: req.body.fullName,
          phone: req.body.phone,
          country: req.body.country,
          organizationName: req.body.organizationName,
          passwordHash: hashPassword(req.body.password),
          verificationToken,
          consentAccepted: req.body.consentAccepted,
        });

        const token = signSessionToken({
          userId: user.id,
          email: user.email,
          fullName: user.fullName,
          roles: user.roles,
          permissions: resolvePermissions(user.roles),
        });

        res.status(201).json({
          token,
          verificationToken,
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
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to register client account.');
      }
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
      const email = req.body.email.toLowerCase();
      const user = repos.auth.findUserByEmail(email);

      if (!user || !verifyPassword(req.body.password, user.passwordHash)) {
        repos.auth.logAuthEvent({
          actorName: email,
          action: 'AUTH_LOGIN_FAILED',
          entityType: 'User',
          entityId: user?.id || 'unknown',
          summary: `Failed client login attempt for ${email}`,
        });
        return res.status(401).json({ error: 'Invalid email or password' });
      }
      if (user.status === 'SUSPENDED') {
        repos.auth.logAuthEvent({
          actorName: email,
          action: 'AUTH_LOGIN_BLOCKED',
          entityType: 'User',
          entityId: user.id,
          summary: `Suspended account login blocked for ${email}`,
        });
        return res.status(403).json({ error: 'Account suspended. Contact AFRINOVERA support.' });
      }

      repos.auth.logAuthEvent({
        actorName: user.fullName,
        action: user.roles.some((r) => r !== 'CLIENT') ? 'STAFF_LOGIN' : 'CLIENT_LOGIN',
        entityType: 'User',
        entityId: user.id,
        summary: `Account signed in (${email})`,
      });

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
    try {
      const user = repos.auth.verifyEmailByToken(req.body.token);
      res.json({ verified: true, email: user.email });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to verify email.');
    }
  });

  router.post('/resend-verification', authenticate, (req, res) => {
    try {
      const verificationToken = generateRandomToken(20);
      repos.auth.issueVerificationToken(req.auth!.userId, verificationToken);
      res.json({ sent: true, verificationToken });
    } catch (err) {
      sendRepositoryError(res, err, 'Unable to issue verification token.');
    }
  });

  router.post(
    '/forgot-password',
    authLimiter,
    validateBody(z.object({ email: z.string().trim().email() })),
    (req, res) => {
      const issuedToken = generateRandomToken(16);
      const user = repos.auth.issuePasswordResetToken(req.body.email, issuedToken);
      res.json({
        message: 'If an account matches that email, a password reset token has been issued.',
        resetToken: user ? issuedToken : undefined,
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
      try {
        repos.auth.resetPasswordByToken(req.body.token, hashPassword(req.body.newPassword));
        res.json({ reset: true });
      } catch (err) {
        sendRepositoryError(res, err, 'Unable to reset password.');
      }
    }
  );

  router.post('/logout', authenticate, (req, res) => {
    repos.auth.logAuthEvent({
      actorName: req.auth!.fullName,
      action: 'AUTH_LOGOUT',
      entityType: 'Session',
      entityId: req.auth!.userId,
      summary: `${req.auth!.email} signed out`,
    });
    res.json({ loggedOut: true });
  });

  router.get('/me', authenticate, (req, res) => {
    const userRecord = repos.auth.findUserById(req.auth!.userId);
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
