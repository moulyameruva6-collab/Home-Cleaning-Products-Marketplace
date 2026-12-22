
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// User Pages
import Home from "./pages/user/Home";
import Products from "./pages/user/Products";
import ProductDetails from "./pages/user/ProductDetails";
import Categories from "./pages/user/Categories";
import Cart from "./pages/user/Cart";
import Wishlist from "./pages/user/Wishlist";
import Checkout from "./pages/user/Checkout";
import Profile from "./pages/user/Profile";
import OrderTracking from "./pages/user/OrderTracking";

// Auth Pages
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLogin from "./pages/auth/AdminLogin";

// Admin Pages
import Dashboard from "./pages/admin/Dashboard";
import ManageCategories from "./pages/admin/ManageCategories";
import ManageOrders from "./pages/admin/ManageOrders";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageProducts from "./pages/admin/Products/ManageProducts";
import AddProduct from "./pages/admin/Products/AddProduct";
import EditProduct from "./pages/admin/Products/EditProduct";

// User Protection
function RequireUser({ children }) {
  const { currentUser, isLoggedIn } = useSelector(
    (state) => state.user
  );

  if (!isLoggedIn || currentUser?.role !== "user") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Admin Protection
function RequireAdmin({ children }) {
  const { currentUser, isLoggedIn } = useSelector(
    (state) => state.user
  );

  if (!isLoggedIn || currentUser?.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}

export default function AllRoutes() {
  const { currentUser, isLoggedIn } = useSelector(
    (state) => state.user
  );

  return (
    <Routes>
      {/* Public User Pages */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/categories" element={<Categories />} />

      {/* User Protected Pages */}
      <Route path="/cart" element={<RequireUser><Cart /></RequireUser>} />
      <Route path="/wishlist" element={<RequireUser><Wishlist /></RequireUser>} />
      <Route path="/checkout" element={<RequireUser><Checkout /></RequireUser>} />
      <Route path="/profile" element={<RequireUser><Profile /></RequireUser>} />
      <Route path="/orders" element={<RequireUser><OrderTracking /></RequireUser>} />

      {/* Authentication */}
      <Route
        path="/login"
        element={
          isLoggedIn
            ? <Navigate to={currentUser?.role === "admin" ? "/admin/dashboard" : "/"} replace />
            : <Login />
        }
      />

      <Route
        path="/register"
        element={isLoggedIn ? <Navigate to="/" replace /> : <Register />}
      />

      <Route
        path="/admin/login"
        element={
          isLoggedIn
            ? <Navigate to={currentUser?.role === "admin" ? "/admin/dashboard" : "/"} replace />
            : <AdminLogin />
        }
      />

      {/* Admin Protected Pages */}
      <Route path="/admin/dashboard" element={<RequireAdmin><Dashboard /></RequireAdmin>} />
      <Route path="/admin/categories" element={<RequireAdmin><ManageCategories /></RequireAdmin>} />
      <Route path="/admin/orders" element={<RequireAdmin><ManageOrders /></RequireAdmin>} />
      <Route path="/admin/users" element={<RequireAdmin><ManageUsers /></RequireAdmin>} />
      <Route path="/admin/products" element={<RequireAdmin><ManageProducts /></RequireAdmin>} />
      <Route path="/admin/products/add" element={<RequireAdmin><AddProduct /></RequireAdmin>} />
      <Route path="/admin/products/edit/:id" element={<RequireAdmin><EditProduct /></RequireAdmin>} />

      {/* Invalid Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
