
import React from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import "../../styles/OrderTracking.css";

const OrderTracking = () => {
  const orders = useSelector((state) => state.orders.items);

  const steps = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
  ];

  const getStatusStep = (status) => {
    return steps.indexOf(status || "Pending");
  };

  return (
    <div className="tracking-page">
      <div className="tracking-header">
        <h1>My Orders</h1>
        <p>Track your orders and check delivery status.</p>
      </div>

      {orders.length === 0 ? (
        <div className="no-tracking-orders">
          <div className="tracking-empty-icon">📦</div>

          <h2>No Orders Yet</h2>

          <p>
            You haven't placed any orders. Start shopping today!
          </p>

          <Link to="/products" className="tracking-shop-btn">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="tracking-orders-list">
          {orders.map((order) => {
            const currentStep = getStatusStep(order.status);
            const isCancelled = order.status === "Cancelled";

            const isOnlinePayment =
              order.paymentMethod === "Online Payment" ||
              order.paymentMethod === "Online";

            return (
              <div className="tracking-order-card" key={order.id}>
                {/* Order Header */}
                <div className="tracking-order-header">
                  <div>
                    <h3>Order #{order.id}</h3>

                    <p>
                      Ordered on:{" "}
                      {order.date
                        ? new Date(order.date).toLocaleDateString("en-IN")
                        : "Date not available"}
                    </p>
                  </div>

                  <span
                    className={`tracking-status ${
                      (order.status || "Pending").toLowerCase()
                    }`}
                  >
                    {order.status || "Pending"}
                  </span>
                </div>

                {/* Order Items */}
                <div className="tracking-products">
                  <h4>Order Items</h4>

                  {order.items?.map((item, index) => (
                    <div className="tracking-product" key={index}>
                      <div>
                        <strong>{item.name}</strong>

                        <p>
                          Quantity: {item.quantity || 1}
                        </p>
                      </div>

                      <strong>
                        ₹
                        {(
                          Number(item.price || 0) *
                          Number(item.quantity || 1)
                        ).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* Payment and Order Details */}
                <div className="tracking-details">
                  <div>
                    <span>Payment Method</span>

                    <strong>
                      {order.paymentMethod || "COD"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>

                    <strong
                      className={
                        isOnlinePayment
                          ? "payment-paid"
                          : "payment-pending"
                      }
                    >
                      {isOnlinePayment
                        ? "Paid"
                        : "Cash on Delivery"}
                    </strong>
                  </div>

                  <div>
                    <span>Total Amount</span>

                    <strong>
                      ₹
                      {Number(order.total || 0).toLocaleString(
                        "en-IN"
                      )}
                    </strong>
                  </div>
                </div>

                {/* Delivery Progress */}
                <div className="tracking-progress">
                  <h4>Delivery Progress</h4>

                  {isCancelled ? (
                    <p className="cancelled-message">
                      This order has been cancelled.
                    </p>
                  ) : (
                    <div className="progress-steps">
                      {steps.map((step, index) => (
                        <div
                          className={`progress-step ${
                            index <= currentStep ? "completed" : ""
                          }`}
                          key={step}
                        >
                          <div className="progress-circle">
                            {index < currentStep
                              ? "✓"
                              : index + 1}
                          </div>

                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
