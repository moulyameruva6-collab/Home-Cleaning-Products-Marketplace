
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../redux/slices/userSlice";
import "../../styles/Login.css";

export default function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
  e.preventDefault();

  if (
    email.trim().toLowerCase() === "admin@gmail.com" &&
    password === "admin123"
  ) {
    dispatch(
      loginUser({
        name: "CleanNest Admin",
        email: "admin@gmail.com",
        role: "admin",
      })
    );

    alert("Admin login successful!");
    navigate("/admin/dashboard");
  } else {
    alert("Invalid Admin email or password!");
  }
};
  return (
    <div className="login-container">
      <div className="login-left">
        <h1>
          CleanNest<span>.</span>
        </h1>

        <div className="login-left-content">
          <p className="login-tag">ADMIN PORTAL</p>

          <h2>
            “Manage your store,
            <br />
            manage your success.”
          </h2>

          <p className="login-quote">
            Welcome to the CleanNest administration
            portal. Manage products, orders, categories
            and customers from one place.
          </p>
        </div>

        <div className="login-left-bottom">
          ✦ Clean Home. Happy Living.
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-content">
          <span className="login-form-label">
            CLEANNEST ADMINISTRATION
          </span>

          <h2>Admin Login</h2>

          <p className="login-description">
            Login to access your admin dashboard.
          </p>

          <form onSubmit={handleLogin}>
            <label>Admin Email</label>

            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit">
              Admin Login →
            </button>
          </form>

          <p className="login-footer">
            <Link to="/login">Go to User Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
