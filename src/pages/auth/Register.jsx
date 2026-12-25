
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../../styles/Register.css";

const BACKEND_URL =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://home-cleaning-products-marketplace.onrender.com";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${BACKEND_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Registration failed");
        return;
      }

      alert("Registration successful! Please login.");
      navigate("/login");

    } catch (error) {
      console.error("Registration error:", error);
      alert("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">

      <div className="register-left">
        <h1>
          CleanNest<span>.</span>
        </h1>

        <div className="left-content">
          <p className="welcome-tag">
            WELCOME TO CLEAN LIVING
          </p>

          <h2>
            “A clean home is
            <br />
            a happy home.”
          </h2>

          <p className="quote-description">
            Make your everyday cleaning simple and effortless.
            Discover the best products to keep your home fresh,
            healthy and beautiful.
          </p>
        </div>

        <div className="left-bottom">
          <span>✦</span> Fresh Spaces. Better Living.
        </div>
      </div>

      <div className="register-right">
        <div className="register-form-content">

          <span className="form-label">
            START YOUR JOURNEY
          </span>

          <h2>Create Account</h2>

          <p className="form-description">
            Join CleanNest and make your home shine.
          </p>

          <form onSubmit={handleRegister}>

            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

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
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create My Account →"}
            </button>

          </form>

          <p className="form-footer">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </div>
      </div>

    </div>
  );
}
