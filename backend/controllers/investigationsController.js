import db from '../database/db.js';

export function getInvestigations(req, res) {
  try {
    const { status, priority, search } = req.query;

    const conditions = [];
    const params = [];

    if (status && status !== 'ALL') {
      conditions.push('i.status = ?');
      params.push(status);
    }

    if (priority && priority !== 'ALL') {
      conditions.push('i.priority = ?');
      params.push(priority);
    }

    if (search && search.trim().length > 0) {
      conditions.push('(i.id LIKE ? OR i.title LIKE ? OR i.transaction_id LIKE ? OR t.customer_id LIKE ?)');
      const s = `%${search.trim()}%`;
      params.push(s, s, s, s);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `
      SELECT 
        i.*,
        t.customer_id,
        t.amount,
        t.currency,
        t.transaction_type,
        t.payment_method,
        t.location,
        t.device_type,
        t.risk_score,
        t.risk_level,
        t.risk_factors,
        t.timestamp as transaction_time
      FROM investigations i
      JOIN transactions t ON i.transaction_id = t.id
      ${whereClause}
      ORDER BY 
        CASE i.priority
          WHEN 'CRITICAL' THEN 1
          WHEN 'HIGH' THEN 2
          WHEN 'MEDIUM' THEN 3
          WHEN 'LOW' THEN 4
          ELSE 5
        END,
        i.created_at DESC
    `;

    const rows = db.prepare(sql).all(...params);

    const formatted = rows.map(r => ({
      ...r,
      evidence_tags: r.evidence_tags ? JSON.parse(r.evidence_tags) : [],
      risk_factors: r.risk_factors ? JSON.parse(r.risk_factors) : []
    }));

    return res.json({
      data: formatted,
      total: formatted.length
    });
  } catch (error) {
    console.error('Error fetching investigations:', error);
    return res.status(500).json({ error: 'Failed to retrieve investigation cases' });
  }
}

export function getInvestigationById(req, res) {
  try {
    const { id } = req.params;

    const inv = db.prepare(`
      SELECT 
        i.*,
        t.customer_id,
        t.amount,
        t.currency,
        t.transaction_type,
        t.payment_method,
        t.location,
        t.device_type,
        t.ip_address,
        t.distance_from_home_km,
        t.prev_24h_txn_count,
        t.avg_amount_ratio,
        t.failed_attempts_last_hour,
        t.risk_score,
        t.risk_level,
        t.fraud_probability,
        t.risk_factors,
        t.recommendation,
        t.timestamp as transaction_time
      FROM investigations i
      JOIN transactions t ON i.transaction_id = t.id
      WHERE i.id = ?
    `).get(id);

    if (!inv) {
      return res.status(404).json({ error: `Investigation ${id} not found` });
    }

    const notes = db.prepare('SELECT * FROM investigation_notes WHERE investigation_id = ? ORDER BY created_at ASC').all(id);

    return res.json({
      ...inv,
      evidence_tags: inv.evidence_tags ? JSON.parse(inv.evidence_tags) : [],
      risk_factors: inv.risk_factors ? JSON.parse(inv.risk_factors) : [],
      notes
    });
  } catch (error) {
    console.error('Error fetching investigation details:', error);
    return res.status(500).json({ error: 'Failed to retrieve investigation case details' });
  }
}

export function createInvestigation(req, res) {
  try {
    const { transaction_id, title, priority = 'HIGH', assigned_to = 'Senior Analyst', notes } = req.body;

    if (!transaction_id) {
      return res.status(400).json({ error: 'transaction_id is required' });
    }

    const txn = db.prepare('SELECT * FROM transactions WHERE id = ?').get(transaction_id);
    if (!txn) {
      return res.status(404).json({ error: `Transaction ${transaction_id} does not exist` });
    }

    const id = `INV-2026-${Date.now().toString().slice(-4)}`;
    const caseTitle = title || `Manual Review: ${txn.transaction_type} (${transaction_id})`;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO investigations (id, transaction_id, title, status, priority, assigned_to, evidence_tags, created_at, updated_at)
      VALUES (?, ?, ?, 'OPEN', ?, ?, ?, ?, ?)
    `).run(
      id,
      transaction_id,
      caseTitle,
      priority,
      assigned_to,
      JSON.stringify(['MANUAL_TRIGGER']),
      now,
      now
    );

    // Initial note
    db.prepare(`
      INSERT INTO investigation_notes (investigation_id, author, note, action_type, created_at)
      VALUES (?, ?, ?, 'COMMENT', ?)
    `).run(
      id,
      assigned_to,
      notes || `Investigation opened for suspicious transaction ${transaction_id}.`,
      now
    );

    // Update transaction status
    db.prepare('UPDATE transactions SET status = "UNDER_INVESTIGATION" WHERE id = ?').run(transaction_id);

    return res.status(201).json({
      message: 'Investigation case created successfully',
      id
    });
  } catch (error) {
    console.error('Error creating investigation:', error);
    return res.status(500).json({ error: 'Failed to create investigation case' });
  }
}

export function updateInvestigation(req, res) {
  try {
    const { id } = req.params;
    const { status, priority, assigned_to, resolution_summary, note } = req.body;

    const inv = db.prepare('SELECT * FROM investigations WHERE id = ?').get(id);
    if (!inv) {
      return res.status(404).json({ error: `Investigation ${id} not found` });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const newStatus = status || inv.status;
    const newPriority = priority || inv.priority;
    const newAssigned = assigned_to || inv.assigned_to;
    const newResolution = resolution_summary !== undefined ? resolution_summary : inv.resolution_summary;

    db.prepare(`
      UPDATE investigations 
      SET status = ?, priority = ?, assigned_to = ?, resolution_summary = ?, updated_at = ?
      WHERE id = ?
    `).run(newStatus, newPriority, newAssigned, newResolution, now, id);

    // Log status note if changed or note provided
    if (note || newStatus !== inv.status) {
      const author = newAssigned || 'Investigator';
      const text = note || `Status updated from ${inv.status} to ${newStatus}.`;
      db.prepare(`
        INSERT INTO investigation_notes (investigation_id, author, note, action_type, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(id, author, text, newStatus !== inv.status ? 'STATUS_CHANGE' : 'COMMENT', now);
    }

    // Also update transaction status if confirmed fraud or false positive
    if (newStatus === 'CONFIRMED_FRAUD') {
      db.prepare('UPDATE transactions SET status = "BLOCKED" WHERE id = ?').run(inv.transaction_id);
    } else if (newStatus === 'FALSE_POSITIVE' || newStatus === 'RESOLVED') {
      db.prepare('UPDATE transactions SET status = "RESOLVED" WHERE id = ?').run(inv.transaction_id);
    }

    return res.json({
      message: 'Investigation updated successfully',
      id,
      status: newStatus
    });
  } catch (error) {
    console.error('Error updating investigation:', error);
    return res.status(500).json({ error: 'Failed to update investigation' });
  }
}

export function addInvestigationNote(req, res) {
  try {
    const { id } = req.params;
    const { author = 'Analyst', note, action_type = 'COMMENT' } = req.body;

    if (!note || note.trim().length === 0) {
      return res.status(400).json({ error: 'Note text cannot be empty' });
    }

    const inv = db.prepare('SELECT id FROM investigations WHERE id = ?').get(id);
    if (!inv) {
      return res.status(404).json({ error: `Investigation ${id} not found` });
    }

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO investigation_notes (investigation_id, author, note, action_type, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, author, note.trim(), action_type, now);

    db.prepare('UPDATE investigations SET updated_at = ? WHERE id = ?').run(now, id);

    return res.status(201).json({
      message: 'Note added successfully',
      created_at: now
    });
  } catch (error) {
    console.error('Error adding investigation note:', error);
    return res.status(500).json({ error: 'Failed to add note' });
  }
}
