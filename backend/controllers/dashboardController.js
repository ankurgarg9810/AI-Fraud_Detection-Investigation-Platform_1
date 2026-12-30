import db from '../database/db.js';

// Short-lived in-memory cache so rapid refreshes / Live Sync avoid re-scanning 12k+ rows
let dashboardCache = null;
let dashboardCacheAt = 0;
const CACHE_TTL_MS = 4000;

export function invalidateDashboardCache() {
  dashboardCache = null;
  dashboardCacheAt = 0;
}

export function getDashboardStats(req, res) {
  try {
    const now = Date.now();
    if (dashboardCache && now - dashboardCacheAt < CACHE_TTL_MS) {
      return res.json(dashboardCache);
    }

    // 1. Single-pass aggregation for transactions (replaces 6 separate table scans)
    const txnAgg = db.prepare(`
      SELECT
        COUNT(*) as total_count,
        COALESCE(SUM(amount), 0) as total_volume,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN 1 ELSE 0 END) as fraud_count,
        COALESCE(SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN amount ELSE 0 END), 0) as total_fraud_amount,
        SUM(CASE WHEN risk_level = 'CRITICAL' THEN 1 ELSE 0 END) as critical_count,
        SUM(CASE WHEN risk_level = 'HIGH' THEN 1 ELSE 0 END) as high_count,
        SUM(CASE WHEN risk_level = 'MEDIUM' THEN 1 ELSE 0 END) as medium_count,
        SUM(CASE WHEN risk_level = 'LOW' THEN 1 ELSE 0 END) as low_count
      FROM transactions
    `).get();

    // 2. Single-pass aggregation for investigations (replaces 6 separate queries)
    const invAgg = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'OPEN' THEN 1 ELSE 0 END) as open_count,
        SUM(CASE WHEN status = 'UNDER_REVIEW' THEN 1 ELSE 0 END) as under_review_count,
        SUM(CASE WHEN status = 'CONFIRMED_FRAUD' THEN 1 ELSE 0 END) as confirmed_count,
        SUM(CASE WHEN status = 'FALSE_POSITIVE' THEN 1 ELSE 0 END) as false_positive_count,
        SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) as resolved_count
      FROM investigations
    `).get();

    const totalTxns = txnAgg.total_count || 0;
    const fraudTxns = txnAgg.fraud_count || 0;
    const fraudRate = totalTxns > 0 ? ((fraudTxns / totalTxns) * 100).toFixed(2) : 0;

    // 3. Risk level distribution
    const riskDistribution = [
      { name: 'Low Risk', level: 'LOW', count: txnAgg.low_count || 0, color: '#10B981' },
      { name: 'Medium Risk', level: 'MEDIUM', count: txnAgg.medium_count || 0, color: '#F59E0B' },
      { name: 'High Risk', level: 'HIGH', count: txnAgg.high_count || 0, color: '#F97316' },
      { name: 'Critical Risk', level: 'CRITICAL', count: txnAgg.critical_count || 0, color: '#EF4444' }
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

    // 7. Payment channel risk breakdown
    const channelBreakdown = db.prepare(`
      SELECT
        payment_method,
        COUNT(*) as total_count,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN 1 ELSE 0 END) as fraud_count,
        ROUND(AVG(risk_score), 1) as avg_risk_score
      FROM transactions
      GROUP BY payment_method
      ORDER BY fraud_count DESC
    `).all();

    // 8. Device fingerprint threat breakdown
    const deviceBreakdown = db.prepare(`
      SELECT
        device_type,
        COUNT(*) as total_count,
        SUM(CASE WHEN risk_level IN ('CRITICAL', 'HIGH') THEN 1 ELSE 0 END) as fraud_count,
        ROUND(AVG(risk_score), 1) as avg_risk_score
      FROM transactions
      GROUP BY device_type
      ORDER BY avg_risk_score DESC
      LIMIT 6
    `).all();

    const payload = {
      summary: {
        total_transactions: totalTxns,
        total_volume: txnAgg.total_volume || 0,
        fraudulent_transactions: fraudTxns,
        total_fraud_amount: txnAgg.total_fraud_amount || 0,
        fraud_detection_rate: parseFloat(fraudRate),
        suspicious_under_review: (invAgg.open_count || 0) + (invAgg.under_review_count || 0),
        confirmed_fraud_cases: invAgg.confirmed_count || 0
      },
      risk_distribution: riskDistribution,
      investigation_status: {
        total: invAgg.total || 0,
        open: invAgg.open_count || 0,
        under_review: invAgg.under_review_count || 0,
        confirmed_fraud: invAgg.confirmed_count || 0,
        false_positive: invAgg.false_positive_count || 0,
        resolved: invAgg.resolved_count || 0
      },
      trends: trendsQuery,
      top_locations: topLocations,
      recent_alerts: recentAlerts,
      channel_breakdown: channelBreakdown,
      device_breakdown: deviceBreakdown
    };

    dashboardCache = payload;
    dashboardCacheAt = Date.now();
    return res.json(payload);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return res.status(500).json({ error: 'Failed to retrieve dashboard statistics' });
  }
}
