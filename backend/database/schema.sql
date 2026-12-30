-- AI Fraud Detection & Investigation Platform Database Schema

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  amount REAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  transaction_type TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  location TEXT NOT NULL,
  country TEXT NOT NULL,
  device_type TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  hour_of_day INTEGER NOT NULL,
  is_night INTEGER NOT NULL,
  distance_from_home_km REAL NOT NULL,
  prev_24h_txn_count INTEGER NOT NULL,
  avg_amount_ratio REAL NOT NULL,
  failed_attempts_last_hour INTEGER NOT NULL,
  login_delay_sec REAL NOT NULL,
  is_foreign_transaction INTEGER NOT NULL,
  risk_score INTEGER NOT NULL,
  risk_level TEXT NOT NULL, -- LOW, MEDIUM, HIGH, CRITICAL
  fraud_probability REAL NOT NULL,
  risk_factors TEXT NOT NULL, -- JSON array
  recommendation TEXT NOT NULL,
  status TEXT DEFAULT 'NORMAL', -- NORMAL, FLAGGED, UNDER_INVESTIGATION, RESOLVED, BLOCKED
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS investigations (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'OPEN', -- OPEN, UNDER_REVIEW, CONFIRMED_FRAUD, FALSE_POSITIVE, RESOLVED
  priority TEXT DEFAULT 'HIGH', -- LOW, MEDIUM, HIGH, CRITICAL
  assigned_to TEXT DEFAULT 'Senior Analyst',
  resolution_summary TEXT,
  evidence_tags TEXT, -- JSON array
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);

CREATE TABLE IF NOT EXISTS investigation_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  investigation_id TEXT NOT NULL,
  author TEXT NOT NULL,
  note TEXT NOT NULL,
  action_type TEXT DEFAULT 'COMMENT', -- COMMENT, STATUS_CHANGE, EVIDENCE_ADDED, RESOLUTION
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (investigation_id) REFERENCES investigations(id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  title TEXT NOT NULL,
  avatar_initials TEXT NOT NULL,
  default_tab TEXT DEFAULT 'dashboard',
  test_case_badge TEXT,
  description TEXT,
  demo_password TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_transactions_risk_level ON transactions(risk_level);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp);
CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_investigations_status ON investigations(status);
CREATE INDEX IF NOT EXISTS idx_investigations_priority ON investigations(priority);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
