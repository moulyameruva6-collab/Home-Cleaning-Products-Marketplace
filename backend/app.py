
import os
import uuid
import re
import requests
import psycopg2
from decimal import Decimal, InvalidOperation

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

load_dotenv()

app = Flask(__name__)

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

# Environment variables
CLIENT_ID = os.getenv("CASHFREE_CLIENT_ID")
CLIENT_SECRET = os.getenv("CASHFREE_CLIENT_SECRET")
API_VERSION = os.getenv("CASHFREE_API_VERSION", "2025-01-01")
DATABASE_URL = os.getenv("DATABASE_URL")

BASE_URL = "https://sandbox.cashfree.com/pg"


# ---------------- DATABASE CONNECTION ----------------

def get_db_connection():
    if not DATABASE_URL:
        raise Exception("DATABASE_URL is not configured")

    return psycopg2.connect(
        DATABASE_URL,
        connect_timeout=10,
        sslmode="require"
    )


# ---------------- CASHFREE HEADERS ----------------

def cashfree_headers():
    return {
        "Content-Type": "application/json",
        "x-api-version": API_VERSION,
        "x-client-id": CLIENT_ID,
        "x-client-secret": CLIENT_SECRET
    }


# ---------------- HOME ----------------

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "CleanNest Backend Running",
        "status": "success"
    })


# ---------------- HEALTH CHECK ----------------

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "Backend is running"
    })


# ---------------- DATABASE TEST ----------------

@app.route("/api/db-test", methods=["GET"])
def db_test():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT current_database()")
        result = cursor.fetchone()

        return jsonify({
            "status": "success",
            "message": "Database connected successfully",
            "database": result[0]
        })

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ---------------- REGISTER API ----------------

@app.route("/api/auth/register", methods=["POST"])
def register():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        name = str(
            data.get("name") or data.get("full_name") or ""
        ).strip()

        email = str(data.get("email") or "").strip().lower()
        password = str(data.get("password") or "")

        if not name or not email or not password:
            return jsonify({
                "status": "error",
                "message": "All fields are required"
            }), 400

        if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
            return jsonify({
                "status": "error",
                "message": "Enter a valid email address"
            }), 400

        if len(password) < 6:
            return jsonify({
                "status": "error",
                "message": "Password must be at least 6 characters"
            }), 400

        password_hash = generate_password_hash(password)

        connection = get_db_connection()
        cursor = connection.cursor()

        # Database automatically generates BIGINT id
        cursor.execute(
            """
            INSERT INTO users
            (full_name, email, password_hash, role)
            VALUES (%s, %s, %s, %s)
            RETURNING id, full_name, email, role
            """,
            (name, email, password_hash, "user")
        )

        user = cursor.fetchone()
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Registration successful",
            "user": {
                "id": str(user[0]),
                "name": user[1],
                "email": user[2],
                "role": user[3]
            }
        }), 201

    except psycopg2.errors.UniqueViolation:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": "Email already registered"
        }), 409

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ---------------- LOGIN API ----------------

@app.route("/api/auth/login", methods=["POST"])
def login():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        email = str(data.get("email") or "").strip().lower()
        password = str(data.get("password") or "")

        if not email or not password:
            return jsonify({
                "status": "error",
                "message": "Email and password are required"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT id, full_name, email, password_hash, role
            FROM users
            WHERE email = %s
            """,
            (email,)
        )

        user = cursor.fetchone()

        if not user or not check_password_hash(user[3], password):
            return jsonify({
                "status": "error",
                "message": "Invalid email or password"
            }), 401

        return jsonify({
            "status": "success",
            "message": "Login successful",
            "user": {
                "id": str(user[0]),
                "name": user[1],
                "email": user[2],
                "role": user[4]
            }
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ---------------- GET USERS API ----------------

@app.route("/api/users", methods=["GET"])
def get_users():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT id, full_name, email, role
            FROM users
            ORDER BY id DESC
        """)

        rows = cursor.fetchall()

        users = []

        for row in rows:
            users.append({
                "id": str(row[0]),
                "name": row[1],
                "email": row[2],
                "role": row[3]
            })

        return jsonify(users), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ---------------- DELETE USER API ----------------

@app.route("/api/users/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            DELETE FROM users
            WHERE id = %s
            AND LOWER(role) != 'admin'
            RETURNING id
        """, (user_id,))

        deleted_user = cursor.fetchone()

        if not deleted_user:
            connection.rollback()
            return jsonify({
                "status": "error",
                "message": "User not found or cannot be deleted"
            }), 404

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "User removed successfully"
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()



# ---------------- GET PRODUCTS API ----------------

@app.route("/api/products", methods=["GET"])
def get_products():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            SELECT
                p.id,
                p.name,
                c.name AS category,
                p.price,
                p.stock,
                p.description,
                p.image_url
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = TRUE
            ORDER BY p.created_at DESC
            """
        )

        rows = cursor.fetchall()

        products = []

        for row in rows:
            products.append({
                "id": str(row[0]),
                "name": row[1],
                "category": row[2],
                "price": float(row[3]),
                "stock": row[4],
                "description": row[5],
                "image": row[6]
            })

        return jsonify(products), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


# ---------------- ADD PRODUCT API ----------------

@app.route("/api/products", methods=["POST"])
def add_product():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}

        name = str(data.get("name") or "").strip()
        category = str(data.get("category") or "").strip()
        description = str(data.get("description") or "").strip()
        image = str(
            data.get("image") or data.get("image_url") or ""
        ).strip()

        try:
            price = float(data.get("price"))
            stock = int(data.get("stock", 0))
        except (TypeError, ValueError):
            return jsonify({
                "status": "error",
                "message": "Invalid price or stock"
            }), 400

        if not name or not category or price < 0 or stock < 0:
            return jsonify({
                "status": "error",
                "message": "Enter valid product details"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO categories (name)
            VALUES (%s)
            ON CONFLICT (name)
            DO UPDATE SET name = EXCLUDED.name
            RETURNING id
            """,
            (category,)
        )

        category_id = cursor.fetchone()[0]

        cursor.execute(
            """
            INSERT INTO products
            (name, description, price, stock, image_url,
             category_id, is_active)
            VALUES (%s, %s, %s, %s, %s, %s, TRUE)
            RETURNING id
            """,
            (
                name,
                description,
                price,
                stock,
                image,
                category_id
            )
        )

        product_id = cursor.fetchone()[0]
        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Product added successfully",
            "id": str(product_id)
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()




# ---------------- CREATE AND LIST ORDERS ----------------

@app.route("/api/orders", methods=["POST"])
def create_order():
    connection = None
    cursor = None

    try:
        data = request.get_json() or {}
        customer = data.get("customer") or {}
        items = data.get("items") or []

        customer_name = str(
            data.get("customer_name") or customer.get("name") or ""
        ).strip()
        email = str(data.get("email") or customer.get("email") or "").strip().lower()
        phone = str(data.get("phone") or customer.get("phone") or "").strip()
        shipping_address = str(
            data.get("shipping_address")
            or ", ".join(
                part for part in [
                    customer.get("address"),
                    customer.get("city"),
                    customer.get("pincode")
                ] if part
            )
        ).strip()
        payment_method = str(
            data.get("payment_method") or data.get("paymentMethod") or ""
        ).strip()
        cashfree_order_id = str(data.get("cashfree_order_id") or "").strip() or None

        if not customer_name or not email or not phone or not shipping_address:
            return jsonify({
                "status": "error",
                "message": "Customer name, email, phone and delivery address are required"
            }), 400

        if payment_method not in ("Cash on Delivery", "Online Payment"):
            return jsonify({
                "status": "error",
                "message": "Invalid payment method"
            }), 400

        if not isinstance(items, list) or not items:
            return jsonify({
                "status": "error",
                "message": "At least one order item is required"
            }), 400

        clean_items = []
        calculated_total = Decimal("0.00")

        for item in items:
            if not isinstance(item, dict):
                return jsonify({
                    "status": "error",
                    "message": "Invalid order item"
                }), 400

            product_name = str(
                item.get("name") or item.get("product_name") or ""
            ).strip()

            try:
                quantity = int(item.get("quantity") or 1)
                price = Decimal(str(item.get("price")))
            except (TypeError, ValueError, InvalidOperation):
                return jsonify({
                    "status": "error",
                    "message": "Invalid product quantity or price"
                }), 400

            if not product_name or quantity < 1 or price < 0:
                return jsonify({
                    "status": "error",
                    "message": "Enter valid product name, quantity and price"
                }), 400

            # order_items.product_id is BIGINT in this database.
            # If the frontend ID is not numeric, save the item with product_id NULL.
            raw_product_id = item.get("id") or item.get("product_id")
            try:
                product_id = int(raw_product_id) if raw_product_id is not None else None
            except (TypeError, ValueError):
                product_id = None

            clean_items.append({
                "product_id": product_id,
                "product_name": product_name,
                "quantity": quantity,
                "price": price
            })
            calculated_total += price * quantity

        calculated_total = calculated_total.quantize(Decimal("0.01"))

        # Verify online payments directly with Cashfree before inserting the order.
        if payment_method == "Online Payment":
            if not cashfree_order_id or not CLIENT_ID or not CLIENT_SECRET:
                return jsonify({
                    "status": "error",
                    "message": "Cashfree payment details are missing"
                }), 400

            payment_response = requests.get(
                f"{BASE_URL}/orders/{cashfree_order_id}",
                headers=cashfree_headers(),
                timeout=30
            )

            payment_result = payment_response.json()
            if payment_response.status_code != 200:
                return jsonify({
                    "status": "error",
                    "message": "Unable to verify Cashfree payment",
                    "details": payment_result
                }), 502

            if str(payment_result.get("order_status", "")).upper() != "PAID":
                return jsonify({
                    "status": "error",
                    "message": "Cashfree payment is not successful yet"
                }), 400

            try:
                cashfree_amount = Decimal(str(payment_result.get("order_amount"))).quantize(
                    Decimal("0.01")
                )
            except (InvalidOperation, TypeError):
                return jsonify({
                    "status": "error",
                    "message": "Could not validate Cashfree payment amount"
                }), 400

            if cashfree_amount != calculated_total:
                return jsonify({
                    "status": "error",
                    "message": "Payment amount does not match the order total"
                }), 400

            payment_status = "PAID"
        else:
            payment_status = "NOT PAID"
            cashfree_order_id = None

        raw_user_id = data.get("user_id")
        try:
            user_id = int(raw_user_id) if raw_user_id is not None else None
        except (TypeError, ValueError):
            user_id = None

        connection = get_db_connection()
        cursor = connection.cursor()

        # Prevent a successful Cashfree redirect/retry from creating duplicates.
        if cashfree_order_id:
            cursor.execute(
                """
                SELECT id, user_id, customer_name, email, phone, total_amount,
                       payment_method, payment_status, order_status,
                       cashfree_order_id, shipping_address, created_at
                FROM orders
                WHERE cashfree_order_id = %s
                LIMIT 1
                """,
                (cashfree_order_id,)
            )
            existing_order = cursor.fetchone()
            if existing_order:
                connection.commit()
                return jsonify({
                    "status": "success",
                    "message": "Order already saved",
                    "order": {
                        "id": existing_order[0],
                        "user_id": existing_order[1],
                        "customer_name": existing_order[2],
                        "email": existing_order[3],
                        "phone": existing_order[4],
                        "total_amount": float(existing_order[5]),
                        "payment_method": existing_order[6],
                        "payment_status": existing_order[7],
                        "order_status": existing_order[8],
                        "cashfree_order_id": existing_order[9],
                        "shipping_address": existing_order[10],
                        "created_at": existing_order[11].isoformat() if existing_order[11] else None
                    }
                }), 200

        cursor.execute(
            """
            INSERT INTO orders
                (user_id, customer_name, email, phone, total_amount,
                 payment_method, payment_status, order_status,
                 cashfree_order_id, shipping_address)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id, created_at
            """,
            (
                user_id,
                customer_name,
                email,
                phone,
                calculated_total,
                payment_method,
                payment_status,
                "PLACED",
                cashfree_order_id,
                shipping_address
            )
        )

        saved_order = cursor.fetchone()
        order_db_id = saved_order[0]

        for item in clean_items:
            # Only link the order item when the ID belongs to a real DB product.
            # Temporary frontend IDs (for example Date.now()) are stored as NULL.
            valid_product_id = None
            candidate_id = item.get("product_id")

            if candidate_id is not None:
                cursor.execute(
                    "SELECT id FROM products WHERE id = %s",
                    (candidate_id,)
                )
                product_row = cursor.fetchone()
                if product_row:
                    valid_product_id = product_row[0]

            cursor.execute(
                """
                INSERT INTO order_items
                    (order_id, product_id, product_name, quantity, price)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    order_db_id,
                    valid_product_id,
                    item["product_name"],
                    item["quantity"],
                    item["price"]
                )
            )

        connection.commit()

        return jsonify({
            "status": "success",
            "message": "Order saved successfully",
            "order": {
                "id": order_db_id,
                "user_id": user_id,
                "customer_name": customer_name,
                "email": email,
                "phone": phone,
                "total_amount": float(calculated_total),
                "payment_method": payment_method,
                "payment_status": payment_status,
                "order_status": "PLACED",
                "cashfree_order_id": cashfree_order_id,
                "shipping_address": shipping_address,
                "created_at": saved_order[1].isoformat() if saved_order[1] else None,
                "items": [
                    {
                        "product_id": item["product_id"],
                        "product_name": item["product_name"],
                        "quantity": item["quantity"],
                        "price": float(item["price"])
                    }
                    for item in clean_items
                ]
            }
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()


@app.route("/api/orders", methods=["GET"])
def get_orders():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        user_id_filter = request.args.get("user_id")
        if user_id_filter:
            try:
                user_id_filter = int(user_id_filter)
            except ValueError:
                return jsonify({
                    "status": "error",
                    "message": "Invalid user_id"
                }), 400

            cursor.execute(
                """
                SELECT id, user_id, customer_name, email, phone, total_amount,
                       payment_method, payment_status, order_status,
                       cashfree_order_id, shipping_address, created_at
                FROM orders
                WHERE user_id = %s
                ORDER BY created_at DESC, id DESC
                """,
                (user_id_filter,)
            )
        else:
            cursor.execute(
                """
                SELECT id, user_id, customer_name, email, phone, total_amount,
                       payment_method, payment_status, order_status,
                       cashfree_order_id, shipping_address, created_at
                FROM orders
                ORDER BY created_at DESC, id DESC
                """
            )

        rows = cursor.fetchall()
        orders = []

        for row in rows:
            order_id = row[0]
            cursor.execute(
                """
                SELECT product_id, product_name, quantity, price
                FROM order_items
                WHERE order_id = %s
                ORDER BY id
                """,
                (order_id,)
            )
            item_rows = cursor.fetchall()

            orders.append({
                "id": order_id,
                "user_id": row[1],
                "customer_name": row[2],
                "email": row[3],
                "phone": row[4],
                "total_amount": float(row[5]),
                "payment_method": row[6],
                "payment_status": row[7],
                "order_status": row[8],
                "cashfree_order_id": row[9],
                "shipping_address": row[10],
                "created_at": row[11].isoformat() if row[11] else None,
                "items": [
                    {
                        "product_id": item[0],
                        "product_name": item[1],
                        "quantity": item[2],
                        "price": float(item[3])
                    }
                    for item in item_rows
                ]
            })

        return jsonify({
            "status": "success",
            "orders": orders
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if connection:
            connection.close()



# ---------------- CASHFREE CREATE PAYMENT ----------------

@app.route("/api/payment/create", methods=["POST"])
def create_payment():
    try:
        if not CLIENT_ID or not CLIENT_SECRET:
            return jsonify({
                "status": "error",
                "message": "Cashfree credentials are not configured"
            }), 500

        data = request.get_json() or {}

        try:
            amount = float(data.get("amount"))
        except (TypeError, ValueError):
            return jsonify({
                "status": "error",
                "message": "Invalid payment amount"
            }), 400

        name = str(data.get("name") or "").strip()
        email = str(data.get("email") or "").strip()
        phone = str(data.get("phone") or "").strip()

        if amount <= 0 or not name or not email:
            return jsonify({
                "status": "error",
                "message": "Valid payment details are required"
            }), 400

        if not re.match(r"^[6-9]\d{9}$", phone):
            return jsonify({
                "status": "error",
                "message": "Enter a valid 10-digit phone number"
            }), 400

        order_id = "cln_" + uuid.uuid4().hex[:20]

        payload = {
            "order_id": order_id,
            "order_amount": amount,
            "order_currency": "INR",
            "customer_details": {
                "customer_id": "customer_" + uuid.uuid4().hex[:10],
                "customer_name": name,
                "customer_email": email,
                "customer_phone": phone
            },
            "order_meta": {
                "return_url": (
                    "https://home-cleaning-products-marketplace.netlify.app/"
                    "checkout?order_id=" + order_id
                )
            }
        }

        response = requests.post(
            f"{BASE_URL}/orders",
            json=payload,
            headers=cashfree_headers(),
            timeout=30
        )

        result = response.json()

        if response.status_code not in (200, 201):
            return jsonify({
                "status": "error",
                "message": result
            }), response.status_code

        return jsonify({
            "status": "success",
            "order_id": order_id,
            "payment_session_id": result.get("payment_session_id")
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


# ---------------- CASHFREE VERIFY PAYMENT ----------------

@app.route("/api/payment/verify/<order_id>", methods=["GET"])
def verify_payment(order_id):
    try:
        if not CLIENT_ID or not CLIENT_SECRET:
            return jsonify({
                "status": "error",
                "message": "Cashfree credentials are not configured"
            }), 500

        response = requests.get(
            f"{BASE_URL}/orders/{order_id}",
            headers=cashfree_headers(),
            timeout=30
        )

        result = response.json()

        if response.status_code != 200:
            return jsonify({
                "status": "error",
                "message": result
            }), response.status_code

        payment_status = result.get("order_status")

        return jsonify({
            "status": "success",
            "order_id": order_id,
            "payment_status": payment_status,
            "paid": payment_status == "PAID"
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


# ---------------- RUN APPLICATION ----------------

if __name__ == "__main__":
    app.run(debug=True, port=5000)
