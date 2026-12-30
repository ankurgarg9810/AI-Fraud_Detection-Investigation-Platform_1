import crypto from 'node:crypto';
import db from '../database/db.js';
import { verifyPassword } from '../database/authSeed.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, demo_password, ...safe } = user;
  return safe;
}

function createSessionForUser(user, actionName = 'USER_LOGIN') {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    user.id,
    expiresAt
  );

  db.prepare(`
    INSERT INTO audit_logs (action, entity_type, entity_id, details)
    VALUES (?, 'USER', ?, ?)
  `).run(actionName, user.id, `${user.name} (${user.role}) authenticated`);

  return { token, expires_at: expiresAt, user: sanitizeUser(user) };
}

export function getDemoAccounts(req, res) {
  try {
    const rows = db.prepare(`
      SELECT id, email, username, name, role, title, avatar_initials,
             default_tab, test_case_badge, description, demo_password
      FROM users
      ORDER BY CASE role
        WHEN 'TEST_CASE_RUNNER' THEN 1
        WHEN 'LEAD_INVESTIGATOR' THEN 2
        WHEN 'SOC_ANALYST' THEN 3
        ELSE 4
      END
    `).all();
    return res.json({ accounts: rows });
  } catch (error) {
    console.error('Failed to fetch demo accounts:', error);
    return res.status(500).json({ error: 'Failed to load demo accounts' });
  }
}

export function login(req, res) {
  try {
    const { identifier, email, password } = req.body || {};
    const loginId = String(identifier || email || '').trim().toLowerCase();
    const pwd = String(password || '');

    if (!loginId || !pwd) {
      return res.status(400).json({ error: 'Email/username and password are required' });
    }

    const user = db.prepare(`
      SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?
    `).get(loginId, loginId);

    if (!user || !verifyPassword(pwd, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials. Try one of the Test Case / Demo accounts.' });
    }

    const session = createSessionForUser(user, 'USER_LOGIN');
    return res.json(session);
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Authentication failed' });
  }
}

export function demoLogin(req, res) {
  try {
    const { userId } = req.body || {};
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(404).json({ error: 'Demo account not found' });
    }

    const session = createSessionForUser(user, 'DEMO_TEST_CASE_LOGIN');
    return res.json(session);
  } catch (error) {
    console.error('Demo login error:', error);
    return res.status(500).json({ error: 'Demo authentication failed' });
  }
}

export function getMe(req, res) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Missing authentication token' });
    }

    const session = db.prepare(`
      SELECT s.token, s.expires_at, u.*
      FROM sessions s
      JOIN users u ON s.user_id = u.id
      WHERE s.token = ?
    `).get(token);

    if (!session || new Date(session.expires_at) < new Date()) {
      if (session) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      return res.status(401).json({ error: 'Session expired or invalid' });
    }

    return res.json({ user: sanitizeUser(session) });
  } catch (error) {
    console.error('Session verification error:', error);
    return res.status(500).json({ error: 'Failed to verify session' });
  }
}

export function logout(req, res) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    if (token) {
      const session = db.prepare('SELECT user_id FROM sessions WHERE token = ?').get(token);
      db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      if (session) {
        db.prepare(`
          INSERT INTO audit_logs (action, entity_type, entity_id, details)
          VALUES ('USER_LOGOUT', 'USER', ?, 'Session terminated by user')
        `).run(session.user_id);
      }
    }
    return res.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ error: 'Failed to logout' });
  }
}
