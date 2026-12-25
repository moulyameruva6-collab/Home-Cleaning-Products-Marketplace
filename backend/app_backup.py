
import os
import uuid
import re
import requests

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Frontend website URLs
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "https://teal-daifuku-5a635d.netlify.app",
                "https://home-cleaning-products-marketplace.netlify.app"
            ]
        }
    }
)

# Cashfree configuration
CLIENT_ID = os.getenv("CASHFREE_CLIENT_ID")
CLIENT_SECRET = os.getenv("CASHFREE_CLIENT_SECRET")
API_VERSION = os.getenv("CASHFREE_API_VERSION", "2025-01-01")

# Sandbox mode
BASE_URL = "https://sandbox.cashfree.com/pg"

def cashfree_headers():
    return {
        "x-client-id": CLIENT_ID,
        "x-client-secret": CLIENT_SECRET,
        "x-api-version": API_VERSION,
        "Content-Type": "application/json",
        "Accept": "application/json"
    }

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "CleanNest Backend is Running!",
        "status": "success"
    })

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "project": "CleanNest"
    })

# CREATE PAYMENT
@app.route("/api/payment/create", methods=["POST"])
def create_payment():

    if not CLIENT_ID or not CLIENT_SECRET:
        return jsonify({
            "error": "Cashfree credentials are missing"
        }), 500

    data = request.get_json(silent=True) or {}

    try:
        amount = round(float(data.get("amount", 0)), 2)
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid amount"}), 400

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    phone = re.sub(r"\D", "", str(data.get("phone", "")))

    if amount <= 0:
        return jsonify({
            "error": "Amount must be greater than zero"
        }), 400

    if not name or not email or len(phone) != 10:
        return jsonify({
            "error": "Valid name, email and 10-digit phone are required"
        }), 400

    order_id = "cln_" + uuid.uuid4().hex[:20]

    payload = {
        "order_id": order_id,
        "order_amount": amount,
        "order_currency": "INR",
        "customer_details": {
            "customer_id": "customer_" + uuid.uuid4().hex[:12],
            "customer_name": name,
            "customer_email": email,
            "customer_phone": phone
        },
        "order_meta": {
            "return_url": (
                "https://home-cleaning-products-marketplace.netlify.app/checkout?order_id={order_id}"
            )
        },
        "order_note": "CleanNest Online Payment"
    }

    try:
        response = requests.post(
            f"{BASE_URL}/orders",
            json=payload,
            headers=cashfree_headers(),
            timeout=30
        )

        result = response.json()

        if response.status_code not in (200, 201):
            return jsonify({
                "error": "Cashfree could not create the payment order",
                "details": result
            }), response.status_code

        return jsonify({
            "message": "Payment session created",
            "order_id": order_id,
            "payment_session_id": result.get("payment_session_id")
        }), 200

    except requests.RequestException:
        return jsonify({
            "error": "Unable to connect to Cashfree"
        }), 502

# VERIFY PAYMENT
@app.route("/api/payment/verify/<order_id>", methods=["GET"])
def verify_payment(order_id):

    if not CLIENT_ID or not CLIENT_SECRET:
        return jsonify({
            "error": "Cashfree credentials are missing"
        }), 500

    try:
        response = requests.get(
            f"{BASE_URL}/orders/{order_id}/payments",
            headers=cashfree_headers(),
            timeout=30
        )

        result = response.json()

        if response.status_code != 200:
            return jsonify({
                "error": "Unable to verify payment",
                "details": result
            }), response.status_code

        if not isinstance(result, list):
            return jsonify({
                "error": "Unexpected Cashfree response"
            }), 502

        if any(
            payment.get("payment_status") == "SUCCESS"
            for payment in result
        ):
            status = "SUCCESS"

        elif any(
            payment.get("payment_status") == "PENDING"
            for payment in result
        ):
            status = "PENDING"

        else:
            status = "FAILED"

        return jsonify({
            "order_id": order_id,
            "payment_status": status
        })

    except requests.RequestException:
        return jsonify({
            "error": "Unable to connect to Cashfree"
        }), 502

if __name__ == "__main__":
    app.run(debug=True, port=5000)