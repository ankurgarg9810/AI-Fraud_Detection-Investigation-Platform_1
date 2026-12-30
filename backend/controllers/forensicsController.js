import db from '../database/db.js';
import { scoreBatchWithML } from '../services/mlService.js';

export const TEST_CASES = [
  {
    id: 'TC-01',
    name: 'Midnight Crypto Drain',
    category: 'Account Takeover',
    threat_vector: 'Emulator + TOR Proxy + Dormant Hours',
    expected_levels: ['CRITICAL', 'HIGH'],
    expected_label: 'CRITICAL (85–100)',
    description: 'High-value transfer at 02:00 AM from an emulated device via an anonymous proxy with 3 prior failed OTP attempts.',
    payload: {
      customer_id: 'CUST_TC_01',
      amount: 98000,
      currency: 'INR',
      transaction_type: 'TRANSFER',
      payment_method: 'Crypto Wallet',
      location: 'Unknown / Proxy',
      country: 'XX',
      device_type: 'Emulator / Virtual Machine',
      hour_of_day: 2,
      distance_from_home_km: 5200,
      prev_24h_txn_count: 16,
      avg_amount_ratio: 12.0,
      failed_attempts_last_hour: 3,
      login_delay_sec: 2.8,
      is_foreign_transaction: 1
    }
  },
  {
    id: 'TC-02',
    name: 'Botnet Credential Stuffing',
    category: 'Automated Bot Attack',
    threat_vector: 'Headless Browser + Ultra-Fast Login + High Velocity',
    expected_levels: ['CRITICAL', 'HIGH'],
    expected_label: 'HIGH / CRITICAL (65+)',
    description: 'Rapid micro-probing attack using a headless browser at 04:00 AM with 28 transactions in 24h and 1.2s login delay.',
    payload: {
      customer_id: 'CUST_TC_02',
      amount: 5.0,
      currency: 'INR',
      transaction_type: 'PAYMENT',
      payment_method: 'Credit Card',
      location: 'London',
      country: 'UK',
      device_type: 'Headless Browser / Bot',
      hour_of_day: 4,
      distance_from_home_km: 6800,
      prev_24h_txn_count: 28,
      avg_amount_ratio: 0.05,
      failed_attempts_last_hour: 4,
      login_delay_sec: 1.2,
      is_foreign_transaction: 1
    }
  },
  {
    id: 'TC-03',
    name: 'Impossible Travel Wire Hijack',
    category: 'Geo-Velocity Fraud',
    threat_vector: 'Rooted Device + 7,900 km Jump + 8.5x Spend',
    expected_levels: ['CRITICAL', 'HIGH'],
    expected_label: 'CRITICAL / HIGH (65+)',
    description: 'Large cash-out initiated from Singapore on a rooted phone 7,900 km from registered domicile after failed PIN retries.',
    payload: {
      customer_id: 'CUST_TC_03',
      amount: 76500,
      currency: 'INR',
      transaction_type: 'CASH_OUT',
      payment_method: 'Net Banking',
      location: 'Singapore',
      country: 'SG',
      device_type: 'Rooted / Jailbroken Device',
      hour_of_day: 3,
      distance_from_home_km: 7900,
      prev_24h_txn_count: 11,
      avg_amount_ratio: 8.5,
      failed_attempts_last_hour: 2,
      login_delay_sec: 4.1,
      is_foreign_transaction: 1
    }
  },
  {
    id: 'TC-04',
    name: 'Legitimate Coffee Shop UPI',
    category: 'Benign Baseline',
    threat_vector: 'Verified iOS App + Local Domicile',
    expected_levels: ['LOW'],
    expected_label: 'LOW (0–34)',
    description: 'Routine daytime UPI payment of ₹280 on the customer’s trusted iOS device 3.5 km from home.',
    payload: {
      customer_id: 'CUST_TC_04',
      amount: 280,
      currency: 'INR',
      transaction_type: 'PAYMENT',
      payment_method: 'UPI',
      location: 'Delhi',
      country: 'IN',
      device_type: 'Mobile App (iOS)',
      hour_of_day: 15,
      distance_from_home_km: 3.5,
      prev_24h_txn_count: 2,
      avg_amount_ratio: 0.9,
      failed_attempts_last_hour: 0,
      login_delay_sec: 42,
      is_foreign_transaction: 0
    }
  },
  {
    id: 'TC-05',
    name: 'Foreign Vacation Booking',
    category: 'Step-Up Verification',
    threat_vector: 'Overseas Card Spend + Normal Daytime Session',
    expected_levels: ['LOW', 'MEDIUM', 'HIGH'],
    expected_label: 'MEDIUM / STEP-UP',
    description: 'Moderate overseas credit card payment in Dubai during daytime with zero failed attempts and natural 38s session pacing.',
    payload: {
      customer_id: 'CUST_TC_05',
      amount: 14500,
      currency: 'INR',
      transaction_type: 'PAYMENT',
      payment_method: 'Credit Card',
      location: 'Dubai',
      country: 'AE',
      device_type: 'Mobile App (Android)',
      hour_of_day: 13,
      distance_from_home_km: 2100,
      prev_24h_txn_count: 4,
      avg_amount_ratio: 2.4,
      failed_attempts_last_hour: 0,
      login_delay_sec: 38,
      is_foreign_transaction: 1
    }
  },
  {
    id: 'TC-06',
    name: 'Routine Grocery Debit Purchase',
    category: 'Benign Baseline',
    threat_vector: 'Trusted Desktop Chrome + Zero Anomalies',
    expected_levels: ['LOW'],
    expected_label: 'LOW (0–34)',
    description: 'Standard evening debit transaction of ₹1,450 from Bangalore with normal frequency and zero failed validations.',
    payload: {
      customer_id: 'CUST_TC_06',
      amount: 1450,
      currency: 'INR',
      transaction_type: 'DEBIT',
      payment_method: 'Debit Card',
      location: 'Bangalore',
      country: 'IN',
      device_type: 'Desktop Web (Chrome)',
      hour_of_day: 19,
      distance_from_home_km: 4.2,
      prev_24h_txn_count: 1,
      avg_amount_ratio: 1.0,
      failed_attempts_last_hour: 0,
      login_delay_sec: 31,
      is_foreign_transaction: 0
    }
  }
];

export function getTestCases(req, res) {
  return res.json({ test_cases: TEST_CASES });
}

export async function runTestCases(req, res) {
  try {
    const { ids, customTest } = req.body || {};
    let casesToRun = TEST_CASES;

    if (Array.isArray(ids) && ids.length > 0) {
      casesToRun = TEST_CASES.filter((tc) => ids.includes(tc.id));
    }

    if (customTest && customTest.payload) {
      casesToRun = [
        {
          id: customTest.id || 'TC-CUSTOM',
          name: customTest.name || 'Custom Scenario Test',
          category: 'Custom Validation',
          threat_vector: `${customTest.payload.device_type || 'Unknown'} • ${customTest.payload.location || 'Unknown'}`,
          expected_levels: customTest.expected_levels || ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
          expected_label: (customTest.expected_levels || ['ANY']).join(' / '),
          description: customTest.description || 'User-defined transaction telemetry scenario.',
          payload: customTest.payload
        }
      ];
    }

    const predictions = await scoreBatchWithML(casesToRun.map((tc) => tc.payload));
    const results = casesToRun.map((tc, idx) => {
      const prediction = predictions[idx];
      const elapsed = prediction.latency_ms ?? 1;
      const passed = tc.expected_levels.includes(prediction.risk_level);

      return {
        test_case: tc,
        prediction,
        passed,
        latency_ms: elapsed
      };
    });

    const passedCount = results.filter((r) => r.passed).length;
    const avgLatency = results.length > 0
      ? Math.round(results.reduce((acc, r) => acc + r.latency_ms, 0) / results.length)
      : 0;

    db.prepare(`
      INSERT INTO audit_logs (action, entity_type, entity_id, details)
      VALUES ('TEST_CASE_SUITE_RUN', 'TEST_SUITE', ?, ?)
    `).run(
      casesToRun.length === 1 ? casesToRun[0].id : 'FULL_SUITE',
      `Executed ${results.length} test case(s): ${passedCount} passed, avg latency ${avgLatency}ms`
    );

    return res.json({
      summary: {
        total: results.length,
        passed: passedCount,
        failed: results.length - passedCount,
        avg_latency_ms: avgLatency,
        executed_at: new Date().toISOString()
      },
      results
    });
  } catch (error) {
    console.error('Error executing test cases:', error);
    return res.status(500).json({ error: 'Failed to run test cases' });
  }
}

export function getEntityNetwork(req, res) {
  try {
    const riskFilter = String(req.query.risk_level || 'HIGH_CRITICAL');
    const limit = Math.min(80, Math.max(15, parseInt(req.query.limit) || 40));

    let where = "WHERE risk_level IN ('CRITICAL', 'HIGH')";
    if (riskFilter === 'CRITICAL') {
      where = "WHERE risk_level = 'CRITICAL'";
    } else if (riskFilter === 'ALL') {
      where = '';
    }

    // Pull transactions clustered around high-frequency IPs or risky devices
    const txns = db.prepare(`
      SELECT id, customer_id, amount, location, country, device_type, ip_address,
             risk_score, risk_level, status, timestamp
      FROM transactions
      ${where}
      ORDER BY risk_score DESC, timestamp DESC
      LIMIT ?
    `).all(limit);

    // Aggregate IP and Device hotspots
    const ipStats = db.prepare(`
      SELECT ip_address, COUNT(*) as txn_count, COUNT(DISTINCT customer_id) as unique_customers,
             ROUND(SUM(amount), 2) as total_exposure, MAX(risk_score) as max_risk
      FROM transactions
      WHERE risk_level IN ('CRITICAL', 'HIGH')
      GROUP BY ip_address
      ORDER BY txn_count DESC, total_exposure DESC
      LIMIT 8
    `).all();

    const deviceStats = db.prepare(`
      SELECT device_type, COUNT(*) as txn_count, COUNT(DISTINCT customer_id) as unique_customers,
             ROUND(SUM(amount), 2) as total_exposure, ROUND(AVG(risk_score), 1) as avg_risk
      FROM transactions
      WHERE risk_level IN ('CRITICAL', 'HIGH')
      GROUP BY device_type
      ORDER BY txn_count DESC
      LIMIT 6
    `).all();

    const nodeMap = new Map();
    const edges = [];

    const addNode = (id, label, type, meta = {}) => {
      if (!nodeMap.has(id)) {
        nodeMap.set(id, { id, label, type, ...meta, degree: 0 });
      }
      const node = nodeMap.get(id);
      node.degree += 1;
      return node;
    };

    for (const t of txns) {
      const custNodeId = `CUST:${t.customer_id}`;
      const ipNodeId = `IP:${t.ip_address}`;
      const devNodeId = `DEV:${t.device_type}`;

      addNode(custNodeId, t.customer_id, 'CUSTOMER', {
        risk_score: t.risk_score,
        risk_level: t.risk_level,
        location: t.location,
        amount: t.amount,
        latest_txn_id: t.id
      });
      addNode(ipNodeId, t.ip_address, 'IP', { location: t.location, risk_level: t.risk_level });
      addNode(devNodeId, t.device_type, 'DEVICE', { risk_level: t.risk_level });

      edges.push({
        source: custNodeId,
        target: ipNodeId,
        txn_id: t.id,
        amount: t.amount,
        risk_score: t.risk_score,
        risk_level: t.risk_level
      });
      edges.push({
        source: custNodeId,
        target: devNodeId,
        txn_id: t.id,
        amount: t.amount,
        risk_score: t.risk_score,
        risk_level: t.risk_level
      });
    }

    return res.json({
      nodes: Array.from(nodeMap.values()),
      edges,
      transactions: txns,
      ip_hotspots: ipStats,
      device_hotspots: deviceStats
    });
  } catch (error) {
    console.error('Error building entity network:', error);
    return res.status(500).json({ error: 'Failed to build entity link graph' });
  }
}

export function getAuditLogs(req, res) {
  try {
    const { entity_type, action, limit = 100 } = req.query;
    const conditions = [];
    const params = [];

    if (entity_type && entity_type !== 'ALL') {
      conditions.push('entity_type = ?');
      params.push(entity_type);
    }
    if (action && action !== 'ALL') {
      conditions.push('action = ?');
      params.push(action);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db.prepare(`
      SELECT * FROM audit_logs
      ${whereClause}
      ORDER BY id DESC
      LIMIT ?
    `).all(...params, Math.min(200, Math.max(10, parseInt(limit) || 100)));

    return res.json({ data: rows, total: rows.length });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return res.status(500).json({ error: 'Failed to retrieve audit logs' });
  }
}
