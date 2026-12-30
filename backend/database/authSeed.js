import crypto from 'node:crypto';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (derivedBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedBuffer, keyBuffer);
}

const DEMO_USERS = [
  {
    id: 'USR_MARCUS',
    email: 'marcus@fraudshield.ai',
    username: 'marcus',
    password: 'Investigate#2026',
    name: 'Marcus Chen',
    role: 'LEAD_INVESTIGATOR',
    title: 'Lead Fraud Investigator',
    avatar_initials: 'MC',
    default_tab: 'dashboard',
    test_case_badge: 'Full Operations',
    description: 'Full access to Executive Dashboard, Case Forensics, Syndicate Graph, Simulator & Audit Logs.'
  },
  {
    id: 'USR_TESTCASE',
    email: 'testcase@fraudshield.ai',
    username: 'testcase',
    password: 'TestCase#2026',
    name: 'QA Test Showcase',
    role: 'TEST_CASE_RUNNER',
    title: 'Automated Test Case Suite',
    avatar_initials: 'QA',
    default_tab: 'test-cases',
    test_case_badge: 'Show Test Cases',
    description: 'Launches directly into the interactive Fraud Test Case Lab to run & verify live ML attack scenarios.'
  },
  {
    id: 'USR_PRIYA',
    email: 'priya@fraudshield.ai',
    username: 'priya',
    password: 'Analyst#2026',
    name: 'Priya Nair',
    role: 'SOC_ANALYST',
    title: 'SOC Triage Analyst',
    avatar_initials: 'PN',
    default_tab: 'transactions',
    test_case_badge: 'Alert Triage',
    description: 'Focused on high-risk transaction triage, real-time simulation, and anomaly escalation.'
  },
  {
    id: 'USR_AUDITOR',
    email: 'auditor@fraudshield.ai',
    username: 'auditor',
    password: 'Audit#2026',
    name: 'Elena Vance',
    role: 'COMPLIANCE_AUDITOR',
    title: 'Compliance & Governance Auditor',
    avatar_initials: 'EV',
    default_tab: 'audit',
    test_case_badge: 'Audit & XAI',
    description: 'Reviews model evaluation telemetry, explainable AI decisions, and immutable audit logs.'
  }
];

export function ensureAuthSeeded(db) {
  const countRow = db.prepare('SELECT COUNT(*) as count FROM users').get();
  if (countRow && countRow.count > 0) return;

  const insert = db.prepare(`
    INSERT INTO users (
      id, email, username, password_hash, name, role, title,
      avatar_initials, default_tab, test_case_badge, description, demo_password
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const u of DEMO_USERS) {
    insert.run(
      u.id,
      u.email,
      u.username,
      hashPassword(u.password),
      u.name,
      u.role,
      u.title,
      u.avatar_initials,
      u.default_tab,
      u.test_case_badge,
      u.description,
      u.password
    );
  }
}
