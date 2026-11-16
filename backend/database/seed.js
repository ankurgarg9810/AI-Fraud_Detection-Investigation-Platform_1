import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const csvPath = path.join(__dirname, '..', '..', 'ml', 'dataset', 'transactions.csv');

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function calculateRisk(txn) {
  let score = 8;
  const reasons = [];

  const amount = Number(txn.amount);
  const ratio = Number(txn.avg_amount_ratio);
  const hour = Number(txn.hour_of_day);
  const dev = String(txn.device_type).toLowerCase();
  const dist = Number(txn.distance_from_home_km);
  const failed = Number(txn.failed_attempts_last_hour);
  const prev24 = Number(txn.prev_24h_txn_count);
  const isForeign = Number(txn.is_foreign_transaction);
  const isNight = Number(txn.is_night);
  const isFraud = Number(txn.is_fraud);

  if (isFraud === 1) {
    score = 80 + Math.floor(Math.random() * 18);
  } else {
    if (ratio > 3.0) score += 20;
    if (amount > 50000) score += 15;
    if (isNight === 1) score += 10;
    if (dist > 1000) score += 15;
    if (failed >= 2) score += 15;
    if (prev24 >= 8) score += 15;
    score = Math.min(score, 55);
  }

  score = Math.min(99, Math.max(5, score));

  let level = 'LOW';
  let recommendation = 'Standard Clearance: Transaction Approved';
  let status = 'NORMAL';

  if (score >= 85) {
    level = 'CRITICAL';
    recommendation = 'Immediate Action: Freeze Transaction & Trigger Emergency Review';
    status = 'FLAGGED';
  } else if (score >= 65) {
    level = 'HIGH';
    recommendation = 'Manual Investigation Required: Flagged for Analyst Review';
    status = 'FLAGGED';
  } else if (score >= 35) {
    level = 'MEDIUM';
    recommendation = 'Enhanced Monitoring: Require Step-Up 2FA Verification';
    status = 'NORMAL';
  }

  // Explainable AI factors
  if (ratio >= 3.0) {
    reasons.push(`Abnormal Spend Velocity: Amount is ${ratio.toFixed(1)}x higher than typical customer average.`);
  } else if (amount > 50000) {
    reasons.push(`High-Value Outlier: Transaction amount ₹${amount.toLocaleString()} exceeds safety threshold.`);
  }

  if (isNight === 1) {
    reasons.push(`Dormant Hours Anomaly: Initiated during unusual night hours (${String(hour).padStart(2, '0')}:00).`);
  }

  if (dev.includes('emulator') || dev.includes('bot') || dev.includes('rooted') || dev.includes('unknown')) {
    reasons.push(`Compromised Device Fingerprint: Device detected as '${txn.device_type}'.`);
  }

  if (dist > 1000 || isForeign === 1) {
    reasons.push(`Geo-Mismatch: Located in ${txn.location} (${dist.toLocaleString()} km away from home base).`);
  }

  if (failed >= 2) {
    reasons.push(`Repeated Authentication Failures: ${failed} failed PIN/OTP attempts in the past hour.`);
  }

  if (prev24 >= 8) {
    reasons.push(`High Frequency: ${prev24} transactions executed within the last 24 hours.`);
  }

  if (reasons.length === 0) {
    reasons.push('Standard behavioral pattern consistent with customer baseline.');
  }

  const prob = (score / 100.0).toFixed(4);

  return {
    risk_score: score,
    risk_level: level,
    fraud_probability: Number(prob),
    risk_factors: JSON.stringify(reasons),
    recommendation,
    status
  };
}

export function seedDatabase() {
  console.log('Seeding SQLite database...');

  // Clear existing
  db.exec('DELETE FROM investigation_notes;');
  db.exec('DELETE FROM investigations;');
  db.exec('DELETE FROM transactions;');
  db.exec('DELETE FROM audit_logs;');

  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found at ${csvPath}. Please run python ml/dataset/generate_dataset.py first.`);
    return;
  }

  const fileContent = fs.readFileSync(csvPath, 'utf8');
  const lines = fileContent.split('\n').filter(l => l.trim().length > 0);
  const headers = parseCSVLine(lines[0]);

  const insertTxn = db.prepare(`
    INSERT INTO transactions (
      id, customer_id, amount, currency, transaction_type, payment_method,
      location, country, device_type, ip_address, timestamp, hour_of_day,
      is_night, distance_from_home_km, prev_24h_txn_count, avg_amount_ratio,
      failed_attempts_last_hour, login_delay_sec, is_foreign_transaction,
      risk_score, risk_level, fraud_probability, risk_factors, recommendation, status
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  console.log(`Processing ${lines.length - 1} records...`);

  // Insert transactions in batches for high speed
  db.exec('BEGIN TRANSACTION;');

  const criticalAndHighTxns = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length < headers.length) continue;

    const row = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx];
    });

    const risk = calculateRisk(row);

    insertTxn.run(
      row.transaction_id,
      row.customer_id,
      parseFloat(row.amount),
      row.currency || 'INR',
      row.transaction_type,
      row.payment_method,
      row.location,
      row.country || 'IN',
      row.device_type,
      row.ip_address,
      row.timestamp,
      parseInt(row.hour_of_day, 10),
      parseInt(row.is_night, 10),
      parseFloat(row.distance_from_home_km),
      parseInt(row.prev_24h_txn_count, 10),
      parseFloat(row.avg_amount_ratio),
      parseInt(row.failed_attempts_last_hour, 10),
      parseFloat(row.login_delay_sec || 30),
      parseInt(row.is_foreign_transaction, 10),
      risk.risk_score,
      risk.risk_level,
      risk.fraud_probability,
      risk.risk_factors,
      risk.recommendation,
      risk.status
    );

    if (risk.risk_level === 'CRITICAL' || risk.risk_level === 'HIGH') {
      criticalAndHighTxns.push({
        ...row,
        risk_score: risk.risk_score,
        risk_level: risk.risk_level,
        factors: JSON.parse(risk.risk_factors)
      });
    }
  }

  db.exec('COMMIT;');
  console.log(`Transactions inserted. Found ${criticalAndHighTxns.length} high/critical transactions.`);

  // Create realistic Investigation Cases from top flagged transactions
  const insertInv = db.prepare(`
    INSERT INTO investigations (
      id, transaction_id, title, status, priority, assigned_to,
      resolution_summary, evidence_tags, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertNote = db.prepare(`
    INSERT INTO investigation_notes (
      investigation_id, author, note, action_type, created_at
    ) VALUES (?, ?, ?, ?, ?)
  `);

  const sampleCases = criticalAndHighTxns.slice(0, 18);
  const analysts = ['Sarah Jenkins (Fraud Lead)', 'Amit Patel (Cyber Forensics)', 'Elena Rostova (Risk Ops)', 'Marcus Chen (AML Analyst)'];
  const statuses = ['OPEN', 'UNDER_REVIEW', 'CONFIRMED_FRAUD', 'FALSE_POSITIVE', 'RESOLVED'];

  db.exec('BEGIN TRANSACTION;');

  sampleCases.forEach((txn, index) => {
    const invId = `INV-2026-${String(index + 101).padStart(4, '0')}`;
    const status = statuses[index % statuses.length];
    const priority = txn.risk_level === 'CRITICAL' ? 'CRITICAL' : 'HIGH';
    const analyst = analysts[index % analysts.length];
    const evidence = [];

    if (txn.device_type.includes('Emulator') || txn.device_type.includes('Bot')) evidence.push('EMULATOR_DETECTED', 'DEVICE_SPOOFING');
    if (Number(txn.avg_amount_ratio) > 3) evidence.push('HIGH_VELOCITY_SPEND');
    if (Number(txn.failed_attempts_last_hour) >= 2) evidence.push('CREDENTIAL_STUFFING');
    if (Number(txn.distance_from_home_km) > 1000) evidence.push('IMPOSSIBLE_TRAVEL');

    const title = `Suspected ${txn.transaction_type} Anomaly - ${txn.customer_id} (Score: ${txn.risk_score})`;

    let resolution = null;
    if (status === 'CONFIRMED_FRAUD') {
      resolution = 'Account compromised via cloned virtual environment. Payment reversed, target wallet blacklisted, customer notified.';
    } else if (status === 'FALSE_POSITIVE') {
      resolution = 'Customer contacted via secure phone verification. Confirmed valid travel purchase in Dubai.';
    } else if (status === 'RESOLVED') {
      resolution = 'Card blocked proactively, replacement card dispatched. Merchant dispute submitted.';
    }

    insertInv.run(
      invId,
      txn.transaction_id,
      title,
      status,
      priority,
      analyst,
      resolution,
      JSON.stringify(evidence),
      txn.timestamp,
      txn.timestamp
    );

    // Initial investigation note
    insertNote.run(
      invId,
      'AI Detection Engine',
      `Automated Case Creation: Risk Score ${txn.risk_score}/100. Primary triggers: ${txn.factors.slice(0, 2).join('; ')}`,
      'EVIDENCE_ADDED',
      txn.timestamp
    );

    if (status !== 'OPEN') {
      insertNote.run(
        invId,
        analyst,
        `Assigned case for forensic audit. Checking IP CIDR range ${txn.ip_address} and transaction logs.`,
        'STATUS_CHANGE',
        txn.timestamp
      );
    }

    if (resolution) {
      insertNote.run(
        invId,
        analyst,
        `Case Finalized: ${resolution}`,
        'RESOLUTION',
        txn.timestamp
      );
    }
  });

  // Seed audit logs
  const insertAudit = db.prepare(`
    INSERT INTO audit_logs (action, entity_type, entity_id, details)
    VALUES (?, ?, ?, ?)
  `);

  insertAudit.run('SYSTEM_INIT', 'DATABASE', 'SCHEMA', 'Database seeded with transactions and baseline investigation cases.');
  insertAudit.run('MODEL_SYNC', 'ML_PIPELINE', 'RandomForest_v1', 'Synchronized preprocessor and fraud detection weights.');

  db.exec('COMMIT;');

  console.log('Database seeding successfully finished!');
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase();
}
