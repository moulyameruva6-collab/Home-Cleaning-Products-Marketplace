import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateUser, logoutUser } from "../../redux/slices/userSlice";
import { useNavigate, Link } from "react-router-dom";
import "../../styles/Profile.css";

const Profile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.user.currentUser);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        pincode: user.pincode || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="profile-login">
        <h2>Please Login First</h2>
        <p>Login to view your profile details.</p>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    dispatch(updateUser(formData));
    setMessage("Profile updated successfully!");
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-sidebar">
          <div className="profile-avatar">
            {formData.name.charAt(0).toUpperCase() || "U"}
          </div>

          <h2>{formData.name || "User"}</h2>
          <p>{formData.email}</p>

          <div className="profile-menu">
            <Link to="/profile" className="active">
              My Profile
            </Link>
            <Link to="/orders">My Orders</Link>
            <Link to="/wishlist">My Wishlist</Link>
            <Link to="/cart">My Cart</Link>
          </div>

          <button className="profile-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="profile-content">
          <div className="profile-heading">
            <h1>My Profile</h1>
            <p>Manage your personal information and address.</p>
          </div>

          {message && (
            <div className="profile-success">{message}</div>
          )}

          <form onSubmit={handleSubmit}>
            <h3>Personal Information</h3>

            <div className="profile-form-grid">
              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <h3 className="profile-address-heading">Delivery Address</h3>

            <div className="profile-field">
              <label>Full Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your complete address"
                rows="3"
              />
            </div>

            <div className="profile-form-grid">
              <div className="profile-field">
                <label>City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </div>

              <div className="profile-field">
                <label>PIN Code</label>
                <input
                  type="text"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="Enter PIN code"
                  maxLength="6"
                />
              </div>
            </div>

            <button type="submit" className="save-profile-btn">
              Save Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;