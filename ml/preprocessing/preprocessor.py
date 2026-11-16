import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder

NUMERICAL_FEATURES = [
    "amount",
    "hour_of_day",
    "distance_from_home_km",
    "prev_24h_txn_count",
    "avg_amount_ratio",
    "failed_attempts_last_hour",
    "login_delay_sec"
]

BINARY_FEATURES = [
    "is_night",
    "is_foreign_transaction"
]

CATEGORICAL_FEATURES = [
    "transaction_type",
    "payment_method",
    "device_type",
    "location"
]

ALL_INPUT_COLUMNS = NUMERICAL_FEATURES + BINARY_FEATURES + CATEGORICAL_FEATURES

def create_preprocessor():
    numeric_transformer = StandardScaler()
    categorical_transformer = OneHotEncoder(handle_unknown="ignore", sparse_output=False)

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", numeric_transformer, NUMERICAL_FEATURES),
            ("bin", "passthrough", BINARY_FEATURES),
            ("cat", categorical_transformer, CATEGORICAL_FEATURES)
        ],
        remainder="drop"
    )
    return preprocessor

def clean_and_prepare_df(df: pd.DataFrame) -> pd.DataFrame:
    df_clean = df.copy()
    
    # Fill defaults if missing
    if "hour_of_day" not in df_clean.columns and "timestamp" in df_clean.columns:
        dt = pd.to_datetime(df_clean["timestamp"])
        df_clean["hour_of_day"] = dt.dt.hour
        df_clean["is_night"] = df_clean["hour_of_day"].apply(lambda h: 1 if 1 <= h <= 5 else 0)

    defaults = {
        "amount": 100.0,
        "hour_of_day": 12,
        "is_night": 0,
        "distance_from_home_km": 5.0,
        "prev_24h_txn_count": 1,
        "avg_amount_ratio": 1.0,
        "failed_attempts_last_hour": 0,
        "login_delay_sec": 45,
        "is_foreign_transaction": 0,
        "transaction_type": "PAYMENT",
        "payment_method": "UPI",
        "device_type": "Mobile App (Android)",
        "location": "Delhi"
    }

    for col, default_val in defaults.items():
        if col not in df_clean.columns:
            df_clean[col] = default_val
        else:
            df_clean[col] = df_clean[col].fillna(default_val)

    return df_clean[ALL_INPUT_COLUMNS]
