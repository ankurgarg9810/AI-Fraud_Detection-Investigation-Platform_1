import os
import sys
import json
import argparse
import joblib
import pandas as pd
import numpy as np

# Add ml folder to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from preprocessing.preprocessor import clean_and_prepare_df

MODELS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
MODEL_PATH = os.path.join(MODELS_DIR, "fraud_model.pkl")
PREPROCESSOR_PATH = os.path.join(MODELS_DIR, "preprocessor.pkl")

def get_risk_level_and_action(score):
    if score >= 85:
        return "CRITICAL", "Immediate Action: Freeze Transaction & Trigger Emergency Review"
    elif score >= 65:
        return "HIGH", "Manual Investigation Required: Flagged for Analyst Review"
    elif score >= 35:
        return "MEDIUM", "Enhanced Monitoring: Require Step-Up 2FA Verification"
    else:
        return "LOW", "Standard Clearance: Transaction Approved"

def explain_transaction(txn_data, probability):
    """Generate human-readable Explainable AI (XAI) risk factors."""
    factors = []
    amount = float(txn_data.get("amount", 0))
    avg_ratio = float(txn_data.get("avg_amount_ratio", 1.0))
    hour = int(txn_data.get("hour_of_day", 12))
    device = str(txn_data.get("device_type", ""))
    location = str(txn_data.get("location", ""))
    distance = float(txn_data.get("distance_from_home_km", 0))
    failed_attempts = int(txn_data.get("failed_attempts_last_hour", 0))
    prev_24h = int(txn_data.get("prev_24h_txn_count", 0))
    is_foreign = int(txn_data.get("is_foreign_transaction", 0))
    login_delay = float(txn_data.get("login_delay_sec", 45))

    if avg_ratio >= 3.0:
        factors.append(f"Abnormal Spend Velocity: Amount is {avg_ratio:.1f}x higher than customer's typical average.")
    elif amount > 50000:
        factors.append(f"High-Value Outlier: Transaction amount ₹{amount:,.2f} exceeds standard safety threshold.")

    if 1 <= hour <= 5:
        factors.append(f"Dormant Hours Anomaly: Initiated during unusual night hours ({hour:02d}:00).")

    if any(k in device.lower() for k in ["emulator", "bot", "headless", "rooted", "jailbroken", "unknown"]):
        factors.append(f"Compromised Device Fingerprint: Device detected as '{device}'.")

    if distance > 1000 or is_foreign == 1:
        factors.append(f"Impossible Travel / Geo-Mismatch: Located in {location} ({distance:,.0f} km away from registered domicile).")

    if failed_attempts >= 2:
        factors.append(f"Repeated Authentication Failures: {failed_attempts} failed PIN/OTP attempts in the past hour.")

    if prev_24h >= 8:
        factors.append(f"High Transaction Frequency: {prev_24h} transactions executed in the last 24 hours.")

    if login_delay < 5:
        factors.append(f"Automated Script Indicator: Ultra-fast form submission ({login_delay:.1f}s) indicates automated bot.")

    if not factors:
        if probability < 0.35:
            factors.append("Legitimate Pattern: Consistent with verified customer historical profile.")
        else:
            factors.append("Multi-factor statistical anomaly detected across combined behavior parameters.")

    return factors

def fallback_heuristic_scoring(txn_data):
    """Intelligent rule-based fallback if ML model artifact is not yet compiled."""
    score = 10
    amount = float(txn_data.get("amount", 100))
    ratio = float(txn_data.get("avg_amount_ratio", 1.0))
    hour = int(txn_data.get("hour_of_day", 12))
    dev = str(txn_data.get("device_type", "")).lower()
    dist = float(txn_data.get("distance_from_home_km", 0))
    failed = int(txn_data.get("failed_attempts_last_hour", 0))
    prev_24h = int(txn_data.get("prev_24h_txn_count", 0))
    is_foreign = int(txn_data.get("is_foreign_transaction", 0))

    if ratio > 5.0 or amount > 80000:
        score += 35
    elif ratio > 2.5:
        score += 15

    if 1 <= hour <= 5:
        score += 20
    if "emulator" in dev or "bot" in dev or "rooted" in dev:
        score += 30
    if dist > 1500 or is_foreign:
        score += 25
    if failed >= 2:
        score += 20
    if prev_24h >= 8:
        score += 15

    score = min(99, max(5, score))
    prob = round(score / 100.0, 4)
    return prob, score

_CACHED_MODEL = None
_CACHED_PREPROCESSOR = None

def _load_artifacts():
    global _CACHED_MODEL, _CACHED_PREPROCESSOR
    if _CACHED_MODEL is None and os.path.exists(MODEL_PATH) and os.path.exists(PREPROCESSOR_PATH):
        _CACHED_MODEL = joblib.load(MODEL_PATH)
        _CACHED_PREPROCESSOR = joblib.load(PREPROCESSOR_PATH)
    return _CACHED_MODEL, _CACHED_PREPROCESSOR

def predict_transaction(txn_data):
    # Ensure all columns present
    df_raw = pd.DataFrame([txn_data])
    df_clean = clean_and_prepare_df(df_raw)

    try:
        model, preprocessor = _load_artifacts()
        if model is not None and preprocessor is not None:
            X_trans = preprocessor.transform(df_clean)
            prob = float(model.predict_proba(X_trans)[0][1])
            # Calibrate risk score to 0 - 100
            risk_score = int(round(prob * 100))
        else:
            prob, risk_score = fallback_heuristic_scoring(txn_data)
    except Exception:
        prob, risk_score = fallback_heuristic_scoring(txn_data)

    risk_level, action = get_risk_level_and_action(risk_score)
    factors = explain_transaction(txn_data, prob)

    result = {
        "transaction_id": txn_data.get("transaction_id", "TEMP_TXN"),
        "customer_id": txn_data.get("customer_id", "UNKNOWN"),
        "amount": txn_data.get("amount", 0),
        "fraud_probability": round(prob, 4),
        "risk_score": risk_score,
        "risk_level": risk_level,
        "recommendation": action,
        "risk_factors": factors,
        "is_fraud": 1 if risk_score >= 65 else 0
    }
    return result

def run_serve_loop():
    """Persistent NDJSON stdin/stdout worker to avoid Python cold-start per request."""
    _load_artifacts()
    sys.stdout.write(json.dumps({"ready": True}) + "\n")
    sys.stdout.flush()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        req_id = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            mode = req.get("mode", "single")
            payload = req.get("payload")
            if mode == "batch" and isinstance(payload, list):
                result = [predict_transaction(item) for item in payload]
            else:
                result = predict_transaction(payload if isinstance(payload, dict) else {})
            sys.stdout.write(json.dumps({"id": req_id, "result": result}) + "\n")
        except Exception as exc:
            sys.stdout.write(json.dumps({"id": req_id, "error": str(exc)}) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AI Fraud Detection Prediction")
    parser.add_argument("--json", type=str, help="Transaction JSON string")
    parser.add_argument("--batch", type=str, help="JSON array of transactions for batch prediction")
    parser.add_argument("--sample", action="store_true", help="Run a sample test prediction")
    parser.add_argument("--serve", action="store_true", help="Run persistent NDJSON worker on stdin/stdout")
    args = parser.parse_args()

    if args.serve:
        run_serve_loop()
    elif args.sample:
        sample_txn = {
            "transaction_id": "TXN_SAMPLE_CRITICAL",
            "customer_id": "CUST0104",
            "amount": 85000.0,
            "currency": "INR",
            "transaction_type": "TRANSFER",
            "payment_method": "Net Banking",
            "location": "Unknown / Proxy",
            "device_type": "Emulator / Virtual Machine",
            "ip_address": "185.220.101.5",
            "hour_of_day": 2,
            "is_night": 1,
            "distance_from_home_km": 4200.0,
            "prev_24h_txn_count": 14,
            "avg_amount_ratio": 9.2,
            "failed_attempts_last_hour": 3,
            "login_delay_sec": 3.2,
            "is_foreign_transaction": 1
        }
        pred = predict_transaction(sample_txn)
        print(json.dumps(pred, indent=2))
    elif args.batch:
        items = json.loads(args.batch)
        preds = [predict_transaction(item) for item in items]
        print(json.dumps(preds))
    elif args.json:
        data = json.loads(args.json)
        pred = predict_transaction(data)
        print(json.dumps(pred))
    else:
        print("Please provide --json, --batch, or --sample")
