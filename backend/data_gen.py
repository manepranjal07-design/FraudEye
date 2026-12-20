import random
from datetime import datetime, timedelta

MERCHANTS = ["Swiggy", "Zomato", "Canteen", "Uber", "Amazon", "Recharge", "Stationery"]


def generate_normal_transactions(n=500, seed=42):
    """Fake 'normal' student transactions used to train the fraud model."""
    rng = random.Random(seed)
    rows = []
    for _ in range(n):
        rows.append({
            "amount": round(rng.uniform(20, 800), 2),
            "hour": rng.randint(8, 22),
            "is_new_merchant": 1 if rng.random() < 0.1 else 0,
        })
    return rows


def generate_sample_history(days=60, seed=7):
    """Fake 60-day history with two hidden subscriptions, for demos."""
    rng = random.Random(seed)
    start = datetime.now() - timedelta(days=days)
    history = []
    for d in range(days):
        day = start + timedelta(days=d)
        if rng.random() < 0.7:
            history.append({
                "date": day.strftime("%Y-%m-%d"),
                "merchant": rng.choice(MERCHANTS),
                "amount": round(rng.uniform(40, 400), 2),
            })
        if d % 30 == 3:
            history.append({"date": day.strftime("%Y-%m-%d"), "merchant": "Netflix", "amount": 199.0})
        if d % 30 == 10:
            history.append({"date": day.strftime("%Y-%m-%d"), "merchant": "Spotify", "amount": 119.0})
    return history