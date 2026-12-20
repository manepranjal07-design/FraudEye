from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from data_gen import generate_sample_history
from fraud_engine import check_transaction, find_subscriptions, predict_balance

app = FastAPI(title="UPI Guardian API")

# CORS lets the website (a different address) call this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Txn(BaseModel):
    date: str  # format: YYYY-MM-DD
    merchant: str
    amount: float


class CheckRequest(BaseModel):
    amount: float
    hour: int
    is_new_merchant: bool = False


class SubsRequest(BaseModel):
    transactions: List[Txn]


class BalanceRequest(BaseModel):
    balance: float
    transactions: List[Txn]


@app.get("/")
def health():
    return {"status": "ok", "app": "UPI Guardian"}


@app.get("/sample-data")
def sample_data():
    return {"transactions": generate_sample_history()}


@app.post("/check-transaction")
def check(req: CheckRequest):
    return check_transaction(req.amount, req.hour, req.is_new_merchant)


@app.post("/subscriptions")
def subscriptions(req: SubsRequest):
    return {"subscriptions": find_subscriptions([t.dict() for t in req.transactions])}


@app.post("/predict-balance")
def balance(req: BalanceRequest):
    return predict_balance(req.balance, [t.dict() for t in req.transactions])