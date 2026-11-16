import random
import os
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_transaction_dataset(num_records=12000, fraud_rate=0.075, random_seed=42):
    random.seed(random_seed)
    np.random.seed(random_seed)

    cities = [
        ("Delhi", "IN", 0.05),
        ("Mumbai", "IN", 0.05),
        ("Bangalore", "IN", 0.04),
        ("Hyderabad", "IN", 0.04),
        ("Chennai", "IN", 0.03),
        ("Kolkata", "IN", 0.03),
        ("Pune", "IN", 0.03),
        ("New York", "US", 0.12),
        ("London", "UK", 0.10),
        ("Dubai", "AE", 0.15),
        ("Singapore", "SG", 0.08),
        ("Unknown / Proxy", "XX", 0.70)
    ]

    device_types = [
        ("Mobile App (iOS)", 0.02),
        ("Mobile App (Android)", 0.03),
        ("Desktop Web (Chrome)", 0.03),
        ("Desktop Web (Firefox)", 0.04),
        ("Mobile Web (Safari)", 0.03),
        ("Headless Browser / Bot", 0.85),
        ("Rooted / Jailbroken Device", 0.75),
        ("Emulator / Virtual Machine", 0.90),
        ("Unknown Device Fingerprint", 0.65)
    ]

    payment_methods = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Crypto Wallet"]
    txn_types = ["TRANSFER", "PAYMENT", "CASH_OUT", "DEBIT", "CASH_IN"]

    # Customer home profiles
    customers = {}
    for i in range(1, 801):
        cid = f"CUST{i:04d}"
        home_city, home_country, _ = random.choice(cities[:7]) # Indian home cities mostly
        avg_spend = round(random.uniform(500, 4500), 2)
        customers[cid] = {
            "home_city": home_city,
            "home_country": home_country,
            "avg_spend": avg_spend,
            "preferred_device": random.choice(device_types[:5])[0]
        }

    records = []
    base_time = datetime.now() - timedelta(days=45)

    for i in range(1, num_records + 1):
        txn_id = f"TXN{10000 + i}"
        customer_id = f"CUST{random.randint(1, 800):04d}"
        cust = customers[customer_id]

        # Time of transaction
        time_offset_seconds = random.randint(0, 45 * 86400)
        txn_time = base_time + timedelta(seconds=time_offset_seconds)
        hour = txn_time.hour
        is_night = 1 if (1 <= hour <= 5) else 0

        # Decide if this transaction is fraudulent based on target probability
        is_fraud = 1 if random.random() < fraud_rate else 0

        if is_fraud:
            # Fraud characteristics
            if random.random() < 0.15:
                # Micro probing
                amount = round(random.uniform(1.0, 10.0), 2)
            else:
                # Big fraudulent drain
                amount = round(cust["avg_spend"] * random.uniform(3.5, 20.0), 2)
                if amount > 150000:
                    amount = round(random.uniform(75000, 150000), 2)

            # High chance of unusual device
            if random.random() < 0.65:
                dev = random.choice(device_types[5:])[0]
            else:
                dev = cust["preferred_device"]

            # High chance of overseas / unknown city
            if random.random() < 0.60:
                city, country, _ = random.choice(cities[7:])
                distance = round(random.uniform(1500, 9500), 1)
                is_foreign = 1
            else:
                city, country = cust["home_city"], cust["home_country"]
                distance = round(random.uniform(5, 120), 1)
                is_foreign = 0

            txn_type = random.choice(["TRANSFER", "CASH_OUT", "PAYMENT"])
            payment_method = random.choice(["Credit Card", "Net Banking", "Crypto Wallet", "UPI"])
            prev_24h_count = random.randint(6, 32)
            failed_attempts = random.randint(1, 5) if random.random() < 0.70 else 0
            login_delay_sec = random.randint(2, 12) # rapid bot submission
        else:
            # Legitimate characteristics
            amount = round(max(50.0, float(np.random.normal(cust["avg_spend"], cust["avg_spend"] * 0.35))), 2)
            dev = cust["preferred_device"] if random.random() < 0.90 else random.choice(device_types[:5])[0]
            
            # Usually home location
            if random.random() < 0.92:
                city, country = cust["home_city"], cust["home_country"]
                distance = round(max(0.5, float(np.random.exponential(8.0))), 1)
                is_foreign = 0
            else:
                other_city, other_country, _ = random.choice(cities[:7])
                city, country = other_city, other_country
                distance = round(random.uniform(150, 1200), 1)
                is_foreign = 0

            txn_type = random.choice(txn_types)
            payment_method = random.choice(payment_methods)
            prev_24h_count = random.randint(0, 5)
            failed_attempts = 1 if random.random() < 0.05 else 0
            login_delay_sec = random.randint(25, 180)

        avg_ratio = round(amount / cust["avg_spend"], 3)
        ip_first = random.choice([103, 49, 182, 14, 157, 185, 45, 193])
        ip_address = f"{ip_first}.{random.randint(10, 240)}.{random.randint(1, 250)}.{random.randint(1, 250)}"

        records.append({
            "transaction_id": txn_id,
            "customer_id": customer_id,
            "amount": amount,
            "currency": "INR",
            "transaction_type": txn_type,
            "payment_method": payment_method,
            "location": city,
            "country": country,
            "device_type": dev,
            "ip_address": ip_address,
            "timestamp": txn_time.strftime("%Y-%m-%d %H:%M:%S"),
            "hour_of_day": hour,
            "is_night": is_night,
            "distance_from_home_km": distance,
            "prev_24h_txn_count": prev_24h_count,
            "avg_amount_ratio": avg_ratio,
            "failed_attempts_last_hour": failed_attempts,
            "login_delay_sec": login_delay_sec,
            "is_foreign_transaction": is_foreign,
            "is_fraud": is_fraud
        })

    df = pd.DataFrame(records)
    df["timestamp_dt"] = pd.to_datetime(df["timestamp"])
    df = df.sort_values("timestamp_dt").drop(columns=["timestamp_dt"]).reset_index(drop=True)
    return df

if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(out_dir, exist_ok=True)
    csv_path = os.path.join(out_dir, "transactions.csv")
    print("Generating synthetic transaction dataset...")
    df = generate_transaction_dataset(num_records=12000, fraud_rate=0.075)
    df.to_csv(csv_path, index=False)
    print(f"Successfully generated {len(df)} transactions to {csv_path}")
    print(f"Fraud distribution:\n{df['is_fraud'].value_counts(normalize=True) * 100}%")
