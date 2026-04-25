import pandas as pd
import numpy as np
import os
from datetime import datetime, timedelta

def generate_data(num_samples=5000):
    np.random.seed(42)
    
    # Generate timestamps over the last 30 days
    now = datetime.now()
    timestamps = [now - timedelta(days=np.random.randint(0, 30), minutes=np.random.randint(0, 1440)) for _ in range(num_samples)]
    timestamps.sort()

    # Features
    transaction_amounts = np.random.exponential(scale=150, size=num_samples) # Most transactions are small
    
    # Merchant types: 0=Retail, 1=Online, 2=Travel, 3=Crypto, 4=Transfer
    merchant_types = np.random.choice([0, 1, 2, 3, 4], size=num_samples, p=[0.5, 0.3, 0.1, 0.05, 0.05])
    
    # Location distance (from typical location, e.g. home) in miles
    location_distances = np.random.lognormal(mean=2.0, sigma=1.5, size=num_samples)
    
    # Previous transactions in last 24h
    recent_tx_count = np.random.poisson(lam=2.5, size=num_samples)
    
    # Base probability for fraud (very low generally)
    fraud_prob = np.zeros(num_samples)
    
    # Increase probability based on certain patterns
    for i in range(num_samples):
        prob = 0.005 # Base 0.5% fraud rate
        
        # High amounts increase risk slightly
        if transaction_amounts[i] > 1000:
            prob += 0.1
        if transaction_amounts[i] > 5000:
            prob += 0.3
            
        # Certain merchants have higher risk
        if merchant_types[i] == 3: # Crypto
            prob += 0.15
        elif merchant_types[i] == 4: # Transfer
            prob += 0.1
            
        # Far locations
        if location_distances[i] > 500:
            prob += 0.15
            
        # Rapid transactions
        if recent_tx_count[i] > 10:
            prob += 0.2
            
        fraud_prob[i] = min(prob, 0.95)

    # Determine actual label
    is_fraud = np.random.binomial(1, fraud_prob)
    
    df = pd.DataFrame({
        "timestamp": [ts.isoformat() for ts in timestamps],
        "amount": np.round(transaction_amounts, 2),
        "merchant_type": merchant_types,
        "location_distance": np.round(location_distances, 2),
        "recent_tx_count": recent_tx_count,
        "is_fraud": is_fraud
    })
    
    # Ensure data directory exists
    os.makedirs(os.path.dirname(__file__), exist_ok=True)
    
    output_file = os.path.join(os.path.dirname(__file__), "transactions.csv")
    df.to_csv(output_file, index=False)
    print(f"Generated {num_samples} transactions and saved to {output_file}")
    print(f"Fraud distribution:\n{df['is_fraud'].value_counts(normalize=True)}")

if __name__ == "__main__":
    generate_data()
