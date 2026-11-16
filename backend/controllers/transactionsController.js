import db from '../database/db.js';
import { scoreTransactionWithML } from '../services/mlService.js';

export function getTransactions(req, res) {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const { risk_level, status, transaction_type, search, sort_by = 'timestamp', sort_dir = 'DESC' } = req.query;

    const conditions = [];
    const params = [];

    if (risk_level && risk_level !== 'ALL') {
      conditions.push('risk_level = ?');
      params.push(risk_level.toUpperCase());
    }

    if (status && status !== 'ALL') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (transaction_type && transaction_type !== 'ALL') {
      conditions.push('transaction_type = ?');
      params.push(transaction_type);
    }

    if (search && search.trim().length > 0) {
      conditions.push('(id LIKE ? OR customer_id LIKE ? OR location LIKE ? OR ip_address LIKE ?)');
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Valid sort columns
    const validSorts = ['timestamp', 'amount', 'risk_score', 'id'];
    const sortCol = validSorts.includes(sort_by) ? sort_by : 'timestamp';
    const sortOrder = sort_dir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Count total
    const countSql = `SELECT COUNT(*) as total FROM transactions ${whereClause}`;
    const totalRow = db.prepare(countSql).get(...params);
    const total = totalRow ? totalRow.total : 0;

    // Fetch paginated rows
    const dataSql = `
      SELECT * FROM transactions
      ${whereClause}
      ORDER BY ${sortCol} ${sortOrder}
      LIMIT ? OFFSET ?
    `;
    const rows = db.prepare(dataSql).all(...params, limit, offset);

    const formatted = rows.map(r => ({
      ...r,
      risk_factors: r.risk_factors ? JSON.parse(r.risk_factors) : []
    }));

    return res.json({
      data: formatted,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return res.status(500).json({ error: 'Failed to retrieve transactions' });
  }
}

export function getTransactionById(req, res) {
  try {
    const { id } = req.params;
    const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);

    if (!txn) {
      return res.status(404).json({ error: `Transaction ${id} not found` });
    }

    // Get linked investigation if any
    const investigation = db.prepare('SELECT * FROM investigations WHERE transaction_id = ?').get(id);
    let notes = [];
    if (investigation) {
      notes = db.prepare('SELECT * FROM investigation_notes WHERE investigation_id = ? ORDER BY created_at ASC').all(investigation.id);
      investigation.evidence_tags = investigation.evidence_tags ? JSON.parse(investigation.evidence_tags) : [];
      investigation.notes = notes;
    }

    return res.json({
      ...txn,
      risk_factors: txn.risk_factors ? JSON.parse(txn.risk_factors) : [],
      investigation: investigation || null
    });
  } catch (error) {
    console.error('Error fetching transaction detail:', error);
    return res.status(500).json({ error: 'Failed to retrieve transaction detail' });
  }
}

export async function createTransaction(req, res) {
  try {
    const payload = req.body;
    if (!payload.amount || !payload.transaction_type) {
      return res.status(400).json({ error: 'Missing required transaction fields: amount, transaction_type' });
    }

    const txnId = payload.transaction_id || `TXN${Date.now().toString().slice(-6)}`;
    const customerId = payload.customer_id || `CUST${Math.floor(Math.random() * 800 + 1).toString().padStart(4, '0')}`;
    const timestamp = payload.timestamp || new Date().toISOString().replace('T', ' ').substring(0, 19);

    const fullTxn = {
      ...payload,
      transaction_id: txnId,
      customer_id: customerId,
      timestamp
    };

    // Run ML prediction
    const prediction = await scoreTransactionWithML(fullTxn);

    const hour = payload.hour_of_day !== undefined ? Number(payload.hour_of_day) : new Date().getHours();
    const isNight = hour >= 1 && hour <= 5 ? 1 : 0;
    const distance = Number(payload.distance_from_home_km || 5.0);
    const prev24 = Number(payload.prev_24h_txn_count || 1);
    const avgRatio = Number(payload.avg_amount_ratio || (Number(payload.amount) / 2500));
    const failedAttempts = Number(payload.failed_attempts_last_hour || 0);
    const loginDelay = Number(payload.login_delay_sec || 35.0);
    const isForeign = Number(payload.is_foreign_transaction || (distance > 1000 ? 1 : 0));

    const status = prediction.risk_level === 'CRITICAL' ? 'FLAGGED' : (prediction.risk_level === 'HIGH' ? 'FLAGGED' : 'NORMAL');

    const insertTxn = db.prepare(`
      INSERT INTO transactions (
        id, customer_id, amount, currency, transaction_type, payment_method,
        location, country, device_type, ip_address, timestamp, hour_of_day,
        is_night, distance_from_home_km, prev_24h_txn_count, avg_amount_ratio,
        failed_attempts_last_hour, login_delay_sec, is_foreign_transaction,
        risk_score, risk_level, fraud_probability, risk_factors, recommendation, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertTxn.run(
      txnId,
      customerId,
      Number(payload.amount),
      payload.currency || 'INR',
      payload.transaction_type,
      payload.payment_method || 'UPI',
      payload.location || 'Delhi',
      payload.country || 'IN',
      payload.device_type || 'Mobile App (Android)',
      payload.ip_address || '103.45.12.89',
      timestamp,
      hour,
      isNight,
      distance,
      prev24,
      avgRatio,
      failedAttempts,
      loginDelay,
      isForeign,
      prediction.risk_score,
      prediction.risk_level,
      prediction.fraud_probability,
      JSON.stringify(prediction.risk_factors),
      prediction.recommendation,
      status
    );

    // If critical/high, automatically initiate investigation case
    let createdInv = null;
    if (prediction.risk_level === 'CRITICAL' || prediction.risk_level === 'HIGH') {
      const invId = `INV-2026-${Date.now().toString().slice(-4)}`;
      const title = `AI Flagged: ${prediction.risk_level} Risk ${payload.transaction_type} (${txnId})`;
      const evidence = ['AI_REALTIME_TRIGGER'];
      if (prediction.risk_score >= 85) evidence.push('CRITICAL_FRAUD_PROBABILITY');

      db.prepare(`
        INSERT INTO investigations (
          id, transaction_id, title, status, priority, assigned_to, evidence_tags, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        invId,
        txnId,
        title,
        'OPEN',
        prediction.risk_level === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
        'Senior Analyst',
        JSON.stringify(evidence),
        timestamp,
        timestamp
      );

      db.prepare(`
        INSERT INTO investigation_notes (investigation_id, author, note, action_type, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        invId,
        'AI Fraud Engine',
        `Real-time alert generated. Risk Score: ${prediction.risk_score}/100. Factors: ${prediction.risk_factors.join('; ')}`,
        'EVIDENCE_ADDED',
        timestamp
      );

      createdInv = invId;
    }

    return res.status(201).json({
      message: 'Transaction successfully processed and recorded',
      transaction_id: txnId,
      risk_score: prediction.risk_score,
      risk_level: prediction.risk_level,
      fraud_probability: prediction.fraud_probability,
      risk_factors: prediction.risk_factors,
      recommendation: prediction.recommendation,
      investigation_created: createdInv
    });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return res.status(500).json({ error: 'Failed to process transaction' });
  }
}
