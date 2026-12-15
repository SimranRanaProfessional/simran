import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredDemoUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface SessionPayload {
  sub: string;
  email: string;
  fullName: string;
  mode: 'demo';
  exp: number;
}

// In-memory demo user store (never persists plain-text passwords)
const demoUsers = new Map<string, StoredDemoUser>();

function hashPassword(password: string, salt?: string): Promise<{ salt: string; hash: string }> {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, actualSalt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve({ salt: actualSalt, hash: derivedKey.toString('hex') });
    });
  });
}

async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  const { hash } = await hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(payload: SessionPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password: string): boolean {
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

function requireBearerAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication token required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const session = verifyToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  (req as Request & { authUser?: SessionPayload }).authUser = session;
  next();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '32kb' }));

  // Demo Auth: Sign Up
  app.post('/api/auth/signup', async (req: Request, res: Response) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const acceptedTerms = Boolean(req.body?.acceptedTerms);

      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Please enter a valid full name (2–80 characters).' });
        return;
      }
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }
      if (!/^[+\d\s()-]{7,20}$/.test(phone)) {
        res.status(400).json({ error: 'Please enter a valid phone number.' });
        return;
      }
      if (!isStrongPassword(password)) {
        res.status(400).json({
          error: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
        });
        return;
      }
      if (!acceptedTerms) {
        res.status(400).json({ error: 'You must agree to the Terms & Conditions to create an account.' });
        return;
      }
      if (demoUsers.has(email)) {
        res.status(409).json({ error: 'An account with this email already exists in this demo session.' });
        return;
      }

      const { salt, hash } = await hashPassword(password);
      const user: StoredDemoUser = {
        id: crypto.randomUUID(),
        fullName,
        email,
        phone,
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: new Date().toISOString(),
      };
      demoUsers.set(email, user);

      const token = signToken({
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        mode: 'demo',
        exp: Date.now() + 1000 * 60 * 60 * 12,
      });

      res.status(201).json({
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          authMode: 'Demo Authentication Mode',
        },
      });
    } catch {
      res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
    }
  });

  // Demo Auth: Sign In
  app.post('/api/auth/signin', async (req: Request, res: Response) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const rememberMe = Boolean(req.body?.rememberMe);

      if (!isValidEmail(email) || !password) {
        res.status(400).json({ error: 'Please enter both a valid email address and your password.' });
        return;
      }

      const user = demoUsers.get(email);
      if (!user) {
        res.status(401).json({
          error: 'Invalid email or password. If you have not created a demo account yet, please Sign Up first or use Demo Guest Access.',
        });
        return;
      }

      const ok = await verifyPassword(password, user.passwordSalt, user.passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const ttl = rememberMe ? 1000 * 60 * 60 * 24 * 7 : 1000 * 60 * 60 * 12;
      const token = signToken({
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
        mode: 'demo',
        exp: Date.now() + ttl,
      });

      res.json({
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          authMode: 'Demo Authentication Mode',
        },
      });
    } catch {
      res.status(500).json({ error: 'Sign in failed. Please try again.' });
    }
  });

  // Demo Auth: Instant One-Click Demo Operator Access (no hardcoded passwords)
  app.post('/api/auth/demo-guest', (_req: Request, res: Response) => {
    const id = 'demo-operator';
    const fullName = 'Traffic Operations Guest';
    const email = 'operator@smarttraffic.demo';

    const token = signToken({
      sub: id,
      email,
      fullName,
      mode: 'demo',
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });

    res.json({
      token,
      user: {
        id,
        fullName,
        email,
        phone: '+1 (555) 010-2400',
        authMode: 'Demo Authentication Mode',
      },
    });
  });

  // Demo Auth: Forgot Password Reset (sets a new scrypt-hashed password for an existing demo user)
  app.post('/api/auth/forgot-password', async (req: Request, res: Response) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please enter a valid email address.' });
        return;
      }

      if (!newPassword) {
        // Step 1: Check email syntax & acknowledge demo reset flow without revealing account existence
        res.json({
          readyForReset: true,
          message:
            'Demo password reset verified for this session. Enter a new password below to update your demo account.',
        });
        return;
      }

      if (!isStrongPassword(newPassword)) {
        res.status(400).json({
          error: 'New password must be at least 8 characters and include uppercase, lowercase, and a number.',
        });
        return;
      }

      const existing = demoUsers.get(email);
      if (!existing) {
        res.status(404).json({
          error: 'No registered demo account found for that email in this server session. Please Sign Up first.',
        });
        return;
      }

      const { salt, hash } = await hashPassword(newPassword);
      existing.passwordSalt = salt;
      existing.passwordHash = hash;
      demoUsers.set(email, existing);

      res.json({
        resetComplete: true,
        message: 'Your demo account password has been updated. You can now sign in with your new password.',
      });
    } catch {
      res.status(500).json({ error: 'Unable to process password reset.' });
    }
  });

  // Verify active Bearer session
  app.get('/api/auth/session', requireBearerAuth, (req: Request, res: Response) => {
    const authUser = (req as Request & { authUser?: SessionPayload }).authUser;
    res.json({
      authenticated: true,
      user: authUser
        ? {
            id: authUser.sub,
            fullName: authUser.fullName,
            email: authUser.email,
            authMode: 'Demo Authentication Mode',
          }
        : null,
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Traffic Management System server running on http://localhost:${PORT}`);
  });
}

startServer();
