
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import "../styles/Navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const { currentUser, isLoggedIn } = useSelector(
    (state) => state.user
  );

  const cartItems = useSelector((state) => state.cart.items);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <header className="main-navbar">
      <div className="navbar-container">

        <Link to="/" className="brand-logo">
          <span className="brand-icon">C</span>
          <span>
            <strong>CleanNest</strong>
            <small>HOME CARE STORE</small>
          </span>
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          type="button"
        >
          ☰
        </button>

        <nav className={`nav-links ${menuOpen ? "nav-active" : ""}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/products" onClick={() => setMenuOpen(false)}>Products</Link>
          <Link to="/categories" onClick={() => setMenuOpen(false)}>Categories</Link>
          <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
        </nav>

        <div className="navbar-actions">

          {isLoggedIn ? (
            currentUser?.role === "admin" ? (
              <Link
                to="/admin/dashboard"
                className="login-link"
                onClick={() => setMenuOpen(false)}
              >
                Admin Dashboard
              </Link>
            ) : (
              <Link
                to="/profile"
                className="login-link"
                onClick={() => setMenuOpen(false)}
              >
                My Account
              </Link>
            )
          ) : (
            <>
              <Link
                to="/login"
                className="login-link"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="register-link"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}

          <Link
            to="/cart"
            className="cart-button"
            onClick={() => setMenuOpen(false)}
          >
            <span>Cart</span>
            <span className="cart-icon">🛒</span>
            <span className="cart-count">{cartCount}</span>
          </Link>

        </div>
      </div>
    </header>
  );
};

export default Navbar;
