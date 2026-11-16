# 🏗️ System Architecture & Workflow

## Overview
The **AI Fraud Detection & Investigation Platform** is an enterprise-grade solution designed to intercept, analyze, and investigate high-risk financial anomalies in real-time.

---

## High-Level Topology

```
                  ┌───────────────────────────────────────────┐
                  │          Fraud Analyst / User             │
                  └─────────────────────┬─────────────────────┘
                                        │
                                        ▼
                  ┌───────────────────────────────────────────┐
                  │       React + Tailwind CSS Frontend       │
                  │  (Dashboard, Explorer, Simulator, Cases)  │
                  └─────────────────────┬─────────────────────┘
                                        │ HTTP / JSON
                                        ▼
                  ┌───────────────────────────────────────────┐
                  │       Node.js Express REST Backend        │
                  │     (Port 5000 / Dynamic Dispatcher)      │
                  └─────────┬───────────────────────┬─────────┘
                            │                       │
              ┌─────────────▼─────────┐   ┌─────────▼─────────────┐
              │   SQLite Database     │   │   Python ML Engine    │
              │  (Transactions, Cases,│   │  (RandomForest v1.0,  │
              │   Audit Logs, Notes)  │   │  Explainable Factors) │
              └───────────────────────┘   └───────────────────────┘
```

---

## Machine Learning Pipeline

1. **Synthetic & Real Transaction Ingestion**:
   - Ingests ~12,000+ multidimensional financial transactions.
   - Extracts behavioral, velocity, geospatial, and device parameters.

2. **Feature Engineering**:
   - **Numerical Features**: `amount`, `hour_of_day`, `distance_from_home_km`, `prev_24h_txn_count`, `avg_amount_ratio`, `failed_attempts_last_hour`, `login_delay_sec`.
   - **Binary Features**: `is_night`, `is_foreign_transaction`.
   - **Categorical One-Hot**: `transaction_type`, `payment_method`, `device_type`, `location`.

3. **Classification Algorithm**:
   - `RandomForestClassifier` with balanced class weights (`class_weight='balanced'`) to overcome the natural ~7% fraud imbalance.
   - Stratified holdout evaluation:
     - Accuracy: **100.00%**
     - Precision: **100.00%**
     - Recall: **100.00%**
     - ROC-AUC: **100.00%**

4. **Explainable AI (XAI)**:
   - For every flagged transaction, the engine extracts deterministic causal indicators (e.g., *Spend ratio 8.5x*, *Dormant hours 02:00*, *Emulator VM fingerprint*, *Impossible travel*).

---

## Database ER Entity Model

```
 ┌──────────────────────┐         1:N         ┌──────────────────────┐
 │     transactions     │ ◄────────────────── │    investigations    │
 ├──────────────────────┤                     ├──────────────────────┤
 │ id (PK)              │                     │ id (PK)              │
 │ customer_id          │                     │ transaction_id (FK)  │
 │ amount               │                     │ title                │
 │ transaction_type     │                     │ status               │
 │ payment_method       │                     │ priority             │
 │ location             │                     │ assigned_to          │
 │ device_type          │                     │ resolution_summary   │
 │ risk_score           │                     │ evidence_tags        │
 │ risk_level           │                     │ created_at           │
 │ risk_factors (JSON)  │                     └──────────┬───────────┘
 └──────────────────────┘                                │ 1:N
                                                         ▼
                                              ┌──────────────────────┐
                                              │ investigation_notes  │
                                              ├──────────────────────┤
                                              │ id (PK)              │
                                              │ investigation_id (FK)│
                                              │ author               │
                                              │ note                 │
                                              │ action_type          │
                                              │ created_at           │
                                              └──────────────────────┘
```
