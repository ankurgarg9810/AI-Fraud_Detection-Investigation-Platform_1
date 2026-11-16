# 🔌 REST API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. System Health
### `GET /api/health`
Returns system status and version info.
```json
{
  "status": "healthy",
  "timestamp": "2026-11-16T06:40:00.000Z",
  "service": "AI Fraud Detection & Investigation API",
  "version": "1.0.0"
}
```

---

## 2. Dashboard Analytics
### `GET /api/dashboard`
Returns aggregated KPI counts, risk distributions, 14-day trends, and recent alerts.
- **Response**:
```json
{
  "summary": {
    "total_transactions": 12000,
    "total_volume": 49439348.22,
    "fraudulent_transactions": 872,
    "total_fraud_amount": 21790344.79,
    "fraud_detection_rate": 7.27,
    "suspicious_under_review": 8,
    "confirmed_fraud_cases": 4
  },
  "risk_distribution": [...],
  "trends": [...],
  "top_locations": [...]
}
```

---

## 3. Transactions
### `GET /api/transactions`
Query parameters:
- `page` (default: `1`)
- `limit` (default: `20`)
- `risk_level` (`ALL`, `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
- `transaction_type` (`ALL`, `TRANSFER`, `PAYMENT`, etc.)
- `search` (Search query across ID, customer, location, IP)
- `sort_by` (`timestamp`, `amount`, `risk_score`)
- `sort_dir` (`ASC`, `DESC`)

### `GET /api/transactions/:id`
Retrieves comprehensive details of a single transaction including Explainable AI triggers and linked investigation case.

### `POST /api/transactions`
Ingests a new transaction, passes it through the ML scoring engine, and commits to the database.
- **Request Body**:
```json
{
  "amount": 85000,
  "transaction_type": "TRANSFER",
  "payment_method": "Net Banking",
  "location": "Unknown / Proxy",
  "device_type": "Emulator / Virtual Machine",
  "hour_of_day": 2,
  "distance_from_home_km": 4500,
  "prev_24h_txn_count": 14,
  "avg_amount_ratio": 9.5,
  "failed_attempts_last_hour": 3,
  "login_delay_sec": 3.2,
  "is_foreign_transaction": 1
}
```

---

## 4. AI Prediction Engine
### `POST /api/predict`
Evaluates transaction attributes in real-time without committing to the database.
- **Response**:
```json
{
  "transaction_id": "TEMP_TXN",
  "amount": 85000,
  "fraud_probability": 0.99,
  "risk_score": 99,
  "risk_level": "CRITICAL",
  "recommendation": "Immediate Action: Freeze Transaction & Trigger Emergency Review",
  "risk_factors": [
    "Abnormal Spend Velocity: Amount is 9.5x higher than typical customer average.",
    "Dormant Hours Anomaly: Initiated during unusual night hours (02:00).",
    "Compromised Device Fingerprint: Device detected as 'Emulator / Virtual Machine'."
  ],
  "is_fraud": 1
}
```

### `GET /api/predict/metrics`
Returns machine learning evaluation metrics, accuracy, precision, recall, confusion matrix, and feature importances.

---

## 5. Investigation Cases
### `GET /api/investigations`
Query parameters: `status`, `priority`, `search`.

### `GET /api/investigations/:id`
Returns full case dossier with audit timeline notes and linked transaction details.

### `POST /api/investigations`
Creates a new investigation case.

### `PUT /api/investigations/:id`
Updates case status (`OPEN`, `UNDER_REVIEW`, `CONFIRMED_FRAUD`, `FALSE_POSITIVE`, `RESOLVED`), priority, and resolution summary.

### `POST /api/investigations/:id/notes`
Adds an investigator audit note to the case timeline.
