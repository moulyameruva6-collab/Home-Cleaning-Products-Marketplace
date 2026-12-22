import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateOrderStatus } from "../../redux/slices/orderSlice";
import "../../styles/ManageOrders.css";

const ManageOrders = () => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.items);

  const handleStatusChange = (orderId, status) => {
    dispatch(
      updateOrderStatus({
        id: orderId,
        status: status,
      })
    );
  };

  return (
    <div className="manage-orders">
      <div className="orders-header">
        <div>
          <h1>Manage Orders</h1>
          <p>View and manage customer orders</p>
        </div>

        <div className="orders-count">
          Total Orders: {orders.length}
        </div>
      </div>

      <div className="orders-table-container">
        {orders.length === 0 ? (
          <div className="no-orders">
            <div className="no-orders-icon">📦</div>
            <h2>No Orders Found</h2>
            <p>Customer orders will appear here.</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Total Amount</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>

                  <td>
                    <strong>{order.customer?.name || order.name || "Customer"}</strong>
                    <small>{order.customer?.email || order.email || ""}</small>
                  </td>

                  <td>
                    {order.items?.map((item, index) => (
                      <div key={index} className="order-product">
                        {item.name} × {item.quantity}
                      </div>
                    ))}
                  </td>

                  <td className="order-amount">
                    ₹{Number(order.total || 0).toLocaleString("en-IN")}
                  </td>

                  <td>{order.paymentMethod || "COD"}</td>

                  <td>
                    {order.date
                      ? new Date(order.date).toLocaleDateString("en-IN")
                      : "-"}
                  </td>

                  <td>
                    <span
                      className={`order-status ${
                        (order.status || "Pending").toLowerCase()
                      }`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td>
                    <select
                      value={order.status || "Pending"}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ManageOrders;