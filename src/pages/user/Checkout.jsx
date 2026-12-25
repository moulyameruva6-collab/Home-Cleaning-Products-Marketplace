
import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  useNavigate,
  Link,
  useSearchParams,
} from "react-router-dom";

import { placeOrder } from "../../redux/slices/orderSlice";
import { removeFromCart } from "../../redux/slices/cartSlice";
import "../../styles/Checkout.css";

const BACKEND_URL =
  "https://home-cleaning-products-marketplace.onrender.com";

// Load Cashfree SDK
const loadCashfreeSDK = () => {
  return new Promise((resolve, reject) => {
    if (window.Cashfree) {
      resolve(window.Cashfree);
      return;
    }

    const existingScript = document.getElementById("cashfree-sdk");

    if (existingScript) {
      existingScript.addEventListener("load", () => {
        window.Cashfree
          ? resolve(window.Cashfree)
          : reject(new Error("Cashfree SDK failed to initialize."));
      });

      existingScript.addEventListener("error", () => {
        reject(new Error("Cashfree SDK could not be loaded."));
      });

      return;
    }

    const script = document.createElement("script");
    script.id = "cashfree-sdk";
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;

    script.onload = () => {
      window.Cashfree
        ? resolve(window.Cashfree)
        : reject(new Error("Cashfree SDK failed to initialize."));
    };

    script.onerror = () => {
      reject(new Error("Cashfree SDK could not be loaded."));
    };

    document.body.appendChild(script);
  });
};

// Load pending order after Cashfree redirect
const loadPendingOrder = () => {
  try {
    const saved = sessionStorage.getItem("cleanNestPendingOrder");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

// Load selected cart IDs
const loadSelectedIds = () => {
  try {
    const saved = sessionStorage.getItem("cleanNestCheckoutItemIds");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const cartItems = useSelector((state) => state.cart.items || []);

  const currentUser = useSelector(
    (state) => state.user.currentUser
  );

  const orderId = searchParams.get("order_id");

  const pendingOrder = loadPendingOrder();
  const selectedIds = loadSelectedIds();

  const selectedCartItems = selectedIds
    ? cartItems.filter((item) =>
        selectedIds.includes(String(item.id))
      )
    : cartItems;

  const checkoutItems =
    orderId && pendingOrder
      ? pendingOrder.items
      : selectedCartItems;

  const total = checkoutItems.reduce(
    (sum, item) =>
      sum +
      Number(item.price || 0) *
        Number(item.quantity || 1),
    0
  );

  const [formData, setFormData] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    paymentMethod: "Cash on Delivery",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const verificationStarted = useRef(false);
  const orderPlaced = useRef(false);

  // Remove purchased products from cart
  const removePurchasedItems = (items) => {
    items.forEach((item) => {
      dispatch(removeFromCart(item.id));
    });

    sessionStorage.removeItem("cleanNestCheckoutItemIds");
  };

  // Save order in Supabase
  const saveOrderToDatabase = async ({
    customer,
    items,
    paymentMethod,
    paymentStatus = "NOT_PAID",
    cashfreeOrderId = null,
    userId = currentUser?.id || null,
  }) => {
    const response = await fetch(`${BACKEND_URL}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        customer,
        items: items.map((item) => ({
          id: item.id,
          name: item.name || item.product_name || "Product",
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 1),
        })),
        paymentMethod,
        paymentStatus,
        cashfreeOrderId,
      }),
    });

    const result = await response.json();

    if (!response.ok || result.status !== "success") {
      throw new Error(
        result.message || "Unable to save order in database."
      );
    }

    return result;
  };

  // Verify Cashfree payment after redirect
  useEffect(() => {
    if (!orderId || verificationStarted.current) {
      return;
    }

    verificationStarted.current = true;

    const verifyPayment = async () => {
      setVerifying(true);
      setError("");

      try {
        const savedOrder = loadPendingOrder();

        if (!savedOrder) {
          throw new Error(
            "Order details not found. Please contact support."
          );
        }

        if (savedOrder.cashfreeOrderId !== orderId) {
          throw new Error("Payment order does not match.");
        }

        const response = await fetch(
          `${BACKEND_URL}/api/payment/verify/${encodeURIComponent(
            orderId
          )}`
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              result.error ||
              "Payment verification failed."
          );
        }

        const paymentStatus = String(
          result.payment_status || result.order_status || ""
        )
          .trim()
          .toUpperCase();

        // Successful payment
        if (
          paymentStatus === "PAID" ||
          paymentStatus === "SUCCESS"
        ) {
          if (orderPlaced.current) return;

          const databaseOrder = await saveOrderToDatabase({
            customer: savedOrder.customer,
            items: savedOrder.items,
            paymentMethod: "Online Payment",
            paymentStatus: "PAID",
            cashfreeOrderId: orderId,
            userId: savedOrder.userId || null,
          });

          orderPlaced.current = true;

          dispatch(
            placeOrder({
              customer: savedOrder.customer,
              items: savedOrder.items,
              total: savedOrder.total,
              paymentMethod: "Online Payment",
              paymentStatus: "Paid",
              cashfreeOrderId: orderId,
              databaseOrderId: databaseOrder.order_id,
            })
          );

          removePurchasedItems(savedOrder.items);

          sessionStorage.removeItem("cleanNestPendingOrder");

          alert(
            "Payment successful! Your order has been saved."
          );

          navigate("/orders", { replace: true });
        } else if (
          paymentStatus === "PENDING" ||
          paymentStatus === "ACTIVE"
        ) {
          setError(
            "Your payment is still pending. Please refresh this page later."
          );
        } else {
          setError(
            "Payment failed. Your order has not been placed."
          );

          sessionStorage.removeItem("cleanNestPendingOrder");
        }
      } catch (err) {
        setError(
          err.message || "Unable to verify payment."
        );
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [orderId, dispatch, navigate]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle checkout submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (loading || verifying) return;

    if (checkoutItems.length === 0) {
      setError("No products selected for checkout.");
      return;
    }

    if (!/^[0-9]{10}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(formData.pincode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.address.trim() ||
      !formData.city.trim()
    ) {
      setError("Please fill all delivery details.");
      return;
    }

    const order = {
      customer: { ...formData },
      items: checkoutItems,
      total,
      paymentMethod: formData.paymentMethod,
    };

    // CASH ON DELIVERY
    if (formData.paymentMethod === "Cash on Delivery") {
      try {
        setLoading(true);

        const databaseOrder = await saveOrderToDatabase({
          customer: formData,
          items: checkoutItems,
          paymentMethod: "Cash on Delivery",
          paymentStatus: "NOT_PAID",
          userId: currentUser?.id || null,
        });

        dispatch(
          placeOrder({
            ...order,
            paymentStatus: "Not Paid",
            databaseOrderId: databaseOrder.order_id,
          })
        );

        removePurchasedItems(checkoutItems);

        alert("Your order has been saved successfully!");

        navigate("/orders");
      } catch (err) {
        setError(
          err.message || "Unable to place your order."
        );
      } finally {
        setLoading(false);
      }

      return;
    }

    // CASHFREE ONLINE PAYMENT
    try {
      setLoading(true);

      const response = await fetch(
        `${BACKEND_URL}/api/payment/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: total,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            result.error ||
            "Unable to create payment."
        );
      }

      if (
        !result.payment_session_id ||
        !result.order_id
      ) {
        throw new Error(
          "Invalid Cashfree payment response."
        );
      }

      // Store order details before redirect
      sessionStorage.setItem(
        "cleanNestPendingOrder",
        JSON.stringify({
          customer: { ...formData },
          items: checkoutItems,
          total,
          userId: currentUser?.id || null,
          cashfreeOrderId: result.order_id,
        })
      );

      const Cashfree = await loadCashfreeSDK();

      const cashfree = Cashfree({
        mode: "sandbox",
      });

      const checkoutResult = await cashfree.checkout({
        paymentSessionId: result.payment_session_id,
        redirectTarget: "_self",
      });

      if (checkoutResult?.error) {
        throw new Error(
          checkoutResult.error.message ||
            "Payment could not be started."
        );
      }
    } catch (err) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // Payment verification screen
  if (orderId && verifying) {
    return (
      <div className="checkout-page">
        <h1>Verifying Payment...</h1>
        <p>Please wait. Do not close this page.</p>
      </div>
    );
  }

  // No products selected
  if (checkoutItems.length === 0 && !orderId) {
    return (
      <div className="checkout-page">
        <h2>No products selected!</h2>
        <Link to="/products">Continue Shopping</Link>
      </div>
    );
  }

  // Payment verification error
  if (orderId && error) {
    return (
      <div className="checkout-page">
        <h1>Payment Verification</h1>

        <p className="checkout-error">{error}</p>

        <button
          type="button"
          className="place-order-btn"
          onClick={() => window.location.reload()}
        >
          Check Payment Again
        </button>

        <p>
          <Link to="/orders">Go to My Orders</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <p className="checkout-subtitle">
        Complete your delivery details to place your order.
      </p>

      <div className="checkout-container">
        {/* DELIVERY FORM */}
        <div className="checkout-form-section">
          <h2>Delivery Information</h2>

          {error && (
            <p className="checkout-error">{error}</p>
          )}

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your name"
              required
            />

            <label>Email Address</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />

            <label>Phone Number</label>

            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter 10 digit phone number"
              pattern="[0-9]{10}"
              maxLength="10"
              required
            />

            <label>Full Address</label>

            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your delivery address"
              rows="3"
              required
            />

            <label>City</label>

            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Enter your city"
              required
            />

            <label>PIN Code</label>

            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="Enter 6 digit PIN code"
              pattern="[0-9]{6}"
              maxLength="6"
              required
            />

            <h2>Payment Method</h2>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
            >
              <option value="Cash on Delivery">
                Cash on Delivery
              </option>

              <option value="Online Payment">
                Online Payment
              </option>
            </select>

            <button
              type="submit"
              className="place-order-btn"
              disabled={loading || verifying}
            >
              {loading
                ? "Processing..."
                : formData.paymentMethod === "Online Payment"
                ? "Pay Now"
                : "Place Order"}
            </button>
          </form>
        </div>

        {/* ORDER SUMMARY */}
        <div className="checkout-summary">
          <h2>Order Summary</h2>

          {checkoutItems.map((item) => (
            <div
              className="summary-item"
              key={item.id}
            >
              <span>
                {item.name || item.product_name} ×{" "}
                {item.quantity || 1}
              </span>

              <strong>
                ₹
                {(
                  Number(item.price) *
                  Number(item.quantity || 1)
                ).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}

          <div className="summary-total">
            <span>Total Amount</span>

            <strong>
              ₹{total.toLocaleString("en-IN")}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
