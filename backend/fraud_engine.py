from collections import defaultdict
from datetime import datetime
from statistics import median

import numpy as np
from sklearn.ensemble import IsolationForest

from data_gen import generate_normal_transactions

# Train once when the server starts
_rows = generate_normal_transactions()
_X = np.array([[r["amount"], r["hour"], r["is_new_merchant"]] for r in _rows])
_model = IsolationForest(contamination=0.05, random_state=42).fit(_X)


def check_transaction(amount, hour, is_new_merchant):
    x = np.array([[amount, hour, int(is_new_merchant)]])
    raw = _model.decision_function(x)[0]  # lower = more unusual
    score = 50 - raw * 250
    reasons = []

    if amount > 5000:
        score += 25
        reasons.append("The amount is much higher than your usual spending.")
    if hour < 6:
        score += 15
        reasons.append("It happened late at night, when you rarely pay.")
    if is_new_merchant:
        score += 10
        reasons.append("You have never paid this merchant before.")
    if not reasons and score >= 60:
        reasons.append("This payment looks different from your normal pattern.")

    score = int(max(0, min(100, score)))
    level = "high" if score >= 70 else "medium" if score >= 40 else "low"
    explanation = " ".join(reasons) if reasons else "This looks like your normal spending."
    return {"risk_score": score, "risk_level": level, "explanation": explanation}


def _parse(d):
    return datetime.strptime(d, "%Y-%m-%d")


def find_subscriptions(transactions):
    """A subscription = same merchant, similar amount, repeating weekly or monthly."""
    by_merchant = defaultdict(list)
    for t in transactions:
        by_merchant[t["merchant"]].append(t)

    found = []
    for merchant, items in by_merchant.items():
        if len(items) < 2:
            continue
        items.sort(key=lambda t: t["date"])
        amounts = [t["amount"] for t in items]
        mid = median(amounts)
        if any(abs(a - mid) > 0.05 * mid for a in amounts):
            continue
        dates = [_parse(t["date"]) for t in items]
        gaps = [(dates[i + 1] - dates[i]).days for i in range(len(dates) - 1)]
        avg_gap = sum(gaps) / len(gaps)
        if 25 <= avg_gap <= 35:
            found.append({"merchant": merchant, "amount": mid, "frequency": "monthly"})
        elif 6 <= avg_gap <= 8:
            found.append({"merchant": merchant, "amount": mid, "frequency": "weekly"})
    return found


def predict_balance(balance, transactions):
    """Days until money runs out, based on average daily spending."""
    if not transactions:
        return {"avg_daily_spend": 0, "days_left": None, "message": "Not enough data."}
    dates = [_parse(t["date"]) for t in transactions]
    span = max((max(dates) - min(dates)).days, 1)
    avg = sum(t["amount"] for t in transactions) / span
    days_left = int(balance / avg) if avg > 0 else None
    msg = f"At this pace, your money will last about {days_left} days." if days_left is not None else "Not enough data."
    return {"avg_daily_spend": round(avg, 2), "days_left": days_left, "message": msg}