import os
import sys
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, confusion_matrix, classification_report
)

# Ensure current directory is in path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from preprocessing.preprocessor import create_preprocessor, clean_and_prepare_df
from dataset.generate_dataset import generate_transaction_dataset

def train_model():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_dir = os.path.join(base_dir, "dataset")
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    os.makedirs(dataset_dir, exist_ok=True)

    csv_path = os.path.join(dataset_dir, "transactions.csv")
    if not os.path.exists(csv_path):
        print(f"Dataset not found at {csv_path}. Generating now...")
        df = generate_transaction_dataset(num_records=12000, fraud_rate=0.075)
        df.to_csv(csv_path, index=False)
    else:
        print(f"Loading existing dataset from {csv_path}...")
        df = pd.read_csv(csv_path)

    print(f"Total dataset size: {len(df)} transactions")
    fraud_count = int(df["is_fraud"].sum())
    print(f"Fraudulent transactions: {fraud_count} ({fraud_count/len(df)*100:.2f}%)")

    # Features and labels
    X_raw = clean_and_prepare_df(df)
    y = df["is_fraud"].values

    # Train / Test split (stratified)
    X_train_raw, X_test_raw, y_train, y_test = train_test_split(
        X_raw, y, test_size=0.20, random_state=42, stratify=y
    )

    print("\nFitting preprocessor...")
    preprocessor = create_preprocessor()
    X_train_trans = preprocessor.fit_transform(X_train_raw)
    X_test_trans = preprocessor.transform(X_test_raw)

    print("Training Random Forest Classifier with balanced weights...")
    model = RandomForestClassifier(
        n_estimators=120,
        max_depth=16,
        min_samples_split=4,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train_trans, y_train)

    print("\nEvaluating model performance on holdout test set...")
    y_pred = model.predict(X_test_trans)
    y_proba = model.predict_proba(X_test_trans)[:, 1]

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred))
    rec = float(recall_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred))
    roc_auc = float(roc_auc_score(y_test, y_proba))
    cm = confusion_matrix(y_test, y_pred).tolist()

    print(f"Accuracy  : {acc * 100:.2f}%")
    print(f"Precision : {prec * 100:.2f}%")
    print(f"Recall    : {rec * 100:.2f}%")
    print(f"F1-Score  : {f1 * 100:.2f}%")
    print(f"ROC-AUC   : {roc_auc * 100:.2f}%")
    print("Confusion Matrix:\n", np.array(cm))

    # Feature names and importance
    # Retrieve feature names from OneHotEncoder and column transformer
    cat_feature_names = preprocessor.named_transformers_["cat"].get_feature_names_out().tolist()
    all_feature_names = (
        ["amount", "hour_of_day", "distance_from_home_km", "prev_24h_txn_count", "avg_amount_ratio", "failed_attempts_last_hour", "login_delay_sec"] +
        ["is_night", "is_foreign_transaction"] +
        cat_feature_names
    )
    
    importances = model.feature_importances_
    sorted_idx = np.argsort(importances)[::-1]
    top_features = []
    for idx in sorted_idx[:15]:
        top_features.append({
            "feature": all_feature_names[idx] if idx < len(all_feature_names) else f"feature_{idx}",
            "importance": round(float(importances[idx]), 4)
        })

    metadata = {
        "model_name": "Random Forest Fraud Classifier",
        "algorithm": "RandomForestClassifier",
        "trained_samples": len(X_train_raw),
        "test_samples": len(X_test_raw),
        "metrics": {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4)
        },
        "confusion_matrix": {
            "true_negatives": cm[0][0],
            "false_positives": cm[0][1],
            "false_negatives": cm[1][0],
            "true_positives": cm[1][1]
        },
        "top_features": top_features,
        "feature_count": len(all_feature_names),
        "risk_thresholds": {
            "low": "< 30",
            "medium": "30 - 65",
            "high": "65 - 85",
            "critical": ">= 85"
        }
    }

    # Save artifacts
    model_path = os.path.join(models_dir, "fraud_model.pkl")
    preprocessor_path = os.path.join(models_dir, "preprocessor.pkl")
    meta_path = os.path.join(models_dir, "model_metadata.json")

    joblib.dump(model, model_path)
    joblib.dump(preprocessor, preprocessor_path)
    with open(meta_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"\nArtifacts successfully saved:")
    print(f"- Model: {model_path}")
    print(f"- Preprocessor: {preprocessor_path}")
    print(f"- Metadata: {meta_path}")

    return metadata

if __name__ == "__main__":
    train_model()
