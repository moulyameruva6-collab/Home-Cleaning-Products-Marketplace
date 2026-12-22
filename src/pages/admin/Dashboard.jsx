
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../redux/slices/userSlice";
import "../../styles/Dashboard.css";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const currentUser = useSelector(
    (state) => state.user.currentUser
  );

  // Get actual Redux data
  const products = useSelector(
    (state) => state.products.items || []
  );

  const orders = useSelector(
    (state) => state.orders.items || []
  );

  const users = useSelector(
    (state) => state.user.users || []
  );

  // Total revenue excluding cancelled orders
  const revenue = orders
    .filter(
      (order) =>
        order.status?.toLowerCase() !== "cancelled"
    )
    .reduce(
      (total, order) =>
        total + Number(order.total || 0),
      0
    );

  // Admin + Customers
  const totalUsers =
    users.filter(
      (user) =>
        user.email?.toLowerCase() !== "admin@gmail.com"
    ).length + 1;

  const handleLogout = () => {
    dispatch(logoutUser());
    alert("Admin logged out successfully!");
    navigate("/admin/login", { replace: true });
  };

  // Dynamic dashboard statistics
  const stats = [
    {
      title: "Total Products",
      count: products.length,
      icon: "📦",
    },
    {
      title: "Total Orders",
      count: orders.length,
      icon: "🛒",
    },
    {
      title: "Total Users",
      count: totalUsers,
      icon: "👥",
    },
    {
      title: "Total Revenue",
      count: `₹${revenue.toLocaleString("en-IN")}`,
      icon: "💰",
    },
  ];

  return (
    <div className="admin-dashboard">

      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome to CleanNest Admin Panel</p>
        </div>

        <div className="admin-header-actions">
          <span className="admin-badge">
            {currentUser?.name || "Administrator"}
          </span>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
            type="button"
          >
            Logout →
          </button>
        </div>
      </div>

      <div className="dashboard-stats">
        {stats.map((item) => (
          <div className="stat-card" key={item.title}>
            <div className="stat-icon">
              {item.icon}
            </div>

            <div>
              <h3>{item.count}</h3>
              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-content">
        <h2>Quick Actions</h2>

        <div className="dashboard-actions">

          <Link
            to="/admin/products"
            className="dashboard-action"
          >
            <span>📦</span>
            <h3>Manage Products</h3>
            <p>Add, edit and delete products</p>
          </Link>

          <Link
            to="/admin/products/add"
            className="dashboard-action"
          >
            <span>➕</span>
            <h3>Add Product</h3>
            <p>Add new cleaning products</p>
          </Link>

          <Link
            to="/admin/categories"
            className="dashboard-action"
          >
            <span>📂</span>
            <h3>Manage Categories</h3>
            <p>Manage product categories</p>
          </Link>

          <Link
            to="/admin/orders"
            className="dashboard-action"
          >
            <span>🛍️</span>
            <h3>Manage Orders</h3>
            <p>View and manage customer orders</p>
          </Link>

          <Link
            to="/admin/users"
            className="dashboard-action"
          >
            <span>👥</span>
            <h3>Manage Users</h3>
            <p>View registered customers</p>
          </Link>

        </div>
      </div>

    </div>
  );
};

export default Dashboard;
