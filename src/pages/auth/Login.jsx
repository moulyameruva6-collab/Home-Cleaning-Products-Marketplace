
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../redux/slices/userSlice";
import "../../styles/Login.css";

const BACKEND_URL =
  "https://home-cleaning-products-marketplace.onrender.com";
export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (loading) return;

    try {
      setLoading(true);

      const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Invalid email or password!");
        return;
      }

      dispatch(loginUser(data.user));

      alert("Login successful!");

      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <h1>
          CleanNest<span>.</span>
        </h1>

        <div className="login-left-content">
          <p className="login-tag">WELCOME BACK</p>

          <h2>
            “Let your home
            <br />
            breathe freshness.”
          </h2>

          <p className="login-quote">
            A fresh beginning starts with a clean space.
            Continue your CleanNest journey and care
            for every corner of your home.
          </p>
        </div>

        <div className="login-left-bottom">
          ✦ Clean Home. Happy Living.
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-content">
          <span className="login-form-label">
            YOUR HOME CARE STORE
          </span>

          <h2>Welcome Back!</h2>

          <p className="login-description">
            Login to explore your CleanNest account.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login to Account →"}
            </button>
          </form>

          <p className="login-footer">
            Don't have an account?{" "}
            <Link to="/register">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
