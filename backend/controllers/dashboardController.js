import db from '../database/db.js';

export function getDashboardStats(req, res) {
  try {
    // 1. Total counts
    const totalRow = db.prepare('SELECT COUNT(*) as count, SUM(amount) as total_volume FROM transactions').get();
    const fraudRow = db.prepare("SELECT COUNT(*) as count, SUM(amount) as total_fraud_amount FROM transactions WHERE risk_level IN ('CRITICAL', 'HIGH')").get();
    const criticalRow = db.prepare("SELECT COUNT(*) as count FROM transactions WHERE risk_level = 'CRITICAL'").get();
    const highRow = db.prepare("SELECT COUNT(*) as count FROM transactions WHERE risk_level = 'HIGH'").get();
    const mediumRow = db.prepare("SELECT COUNT(*) as count FROM transactions WHERE risk_level = 'MEDIUM'").get();
    const lowRow = db.prepare("SELECT COUNT(*) as count FROM transactions WHERE risk_level = 'LOW'").get();

    // 2. Investigation counts
    const invTotal = db.prepare('SELECT COUNT(*) as count FROM investigations').get();
    const invOpen = db.prepare("SELECT COUNT(*) as count FROM investigations WHERE status = 'OPEN'").get();
    const invUnderReview = db.prepare("SELECT COUNT(*) as count FROM investigations WHERE status = 'UNDER_REVIEW'").get();
    const invConfirmed = db.prepare("SELECT COUNT(*) as count FROM investigations WHERE status = 'CONFIRMED_FRAUD'").get();
    const invFalsePositive = db.prepare("SELECT COUNT(*) as count FROM investigations WHERE status = 'FALSE_POSITIVE'").get();
    const invResolved = db.prepare("SELECT COUNT(*) as count FROM investigations WHERE status = 'RESOLVED'").get();

    const totalTxns = totalRow.count || 0;
    const fraudTxns = fraudRow.count || 0;
    const fraudRate = totalTxns > 0 ? ((fraudTxns / totalTxns) * 100).toFixed(2) : 0;

    // 3. Risk level distribution
    const riskDistribution = [
      { name: 'Low Risk', level: 'LOW', count: lowRow.count || 0, color: '#10B981' },
      { name: 'Medium Risk', level: 'MEDIUM', count: mediumRow.count || 0, color: '#F59E0B' },
      { name: 'High Risk', level: 'HIGH', count: highRow.count || 0, color: '#F97316' },
      { name: 'Critical Risk', level: 'CRITICAL', count: criticalRow.count || 0, color: '#EF4444' }
    ];

    // 4. Daily transaction and fraud trend (last 14 days)
    const trendsQuery = db.prepare(`
      SELECT 
        SUBSTR(timestamp, 1, 10) as date,
        COUNT(*) as total,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN 1 ELSE 0 END) as fraud_count,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN amount ELSE 0 END) as fraud_volume
      FROM transactions
      GROUP BY SUBSTR(timestamp, 1, 10)
      ORDER BY date ASC
      LIMIT 14
    `).all();

    // 5. Top high-risk locations
    const topLocations = db.prepare(`
      SELECT 
        location,
        COUNT(*) as total_count,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN 1 ELSE 0 END) as fraud_count,
        ROUND(AVG(risk_score), 1) as avg_risk_score
      FROM transactions
      GROUP BY location
      ORDER BY fraud_count DESC
      LIMIT 6
    `).all();

    // 6. Recent critical alerts
    const recentAlerts = db.prepare(`
      SELECT id, customer_id, amount, currency, transaction_type, location, device_type, timestamp, risk_score, risk_level, status
      FROM transactions
      WHERE risk_level IN ('CRITICAL', 'HIGH')
      ORDER BY timestamp DESC
      LIMIT 6
    `).all();

    return res.json({
      summary: {
        total_transactions: totalTxns,
        total_volume: totalRow.total_volume || 0,
        fraudulent_transactions: fraudTxns,
        total_fraud_amount: fraudRow.total_fraud_amount || 0,
        fraud_detection_rate: parseFloat(fraudRate),
        suspicious_under_review: (invOpen.count || 0) + (invUnderReview.count || 0),
        confirmed_fraud_cases: invConfirmed.count || 0
      },
      risk_distribution: riskDistribution,
      investigation_status: {
        total: invTotal.count || 0,
        open: invOpen.count || 0,
        under_review: invUnderReview.count || 0,
        confirmed_fraud: invConfirmed.count || 0,
        false_positive: invFalsePositive.count || 0,
        resolved: invResolved.count || 0
      },
      trends: trendsQuery,
      top_locations: topLocations,
      recent_alerts: recentAlerts
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return res.status(500).json({ error: 'Failed to retrieve dashboard statistics' });
  }
}
