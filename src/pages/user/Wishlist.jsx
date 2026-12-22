import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { removeFromWishlist } from "../../redux/slices/wishlistSlice";
import { addToCart } from "../../redux/slices/cartSlice";
import "../../styles/Wishlist.css";

const Wishlist = () => {
  const dispatch = useDispatch();

  const wishlistItems = useSelector((state) => state.wishlist.items);

  const handleRemove = (id) => {
    dispatch(removeFromWishlist(id));
  };

  const handleAddToCart = (product) => {
    if (Number(product.stock || 0) <= 0) {
      alert("This product is out of stock!");
      return;
    }

    dispatch(addToCart({ ...product, quantity: 1 }));
    alert("Product added to cart!");
  };

  return (
    <div className="wishlist-page">
      <div className="wishlist-header">
        <h1>My Wishlist ♡</h1>
        <p>Your favorite cleaning products in one place.</p>
      </div>

      <div className="wishlist-count">
        {wishlistItems.length} Saved Products
      </div>

      {wishlistItems.length === 0 ? (
        <div className="empty-wishlist">
          <div className="wishlist-empty-icon">♡</div>
          <h2>Your Wishlist is Empty</h2>
          <p>Save your favorite products and find them here later.</p>
          <Link to="/products" className="wishlist-shop-btn">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {wishlistItems.map((product) => (
            <div className="wishlist-card" key={product.id}>
              <button
                className="wishlist-remove-btn"
                onClick={() => handleRemove(product.id)}
                title="Remove from wishlist"
              >
                ×
              </button>

              <Link
                to={`/product/${product.id}`}
                className="wishlist-image"
              >
                {product.image ? (
                  <img src={product.image} alt={product.name} />
                ) : (
                  <div className="wishlist-placeholder">🧴</div>
                )}
              </Link>

              <div className="wishlist-info">
                <span>{product.category || "Home Cleaning"}</span>

                <Link
                  to={`/product/${product.id}`}
                  className="wishlist-product-name"
                >
                  {product.name}
                </Link>

                <h3>
                  ₹{Number(product.price || 0).toLocaleString("en-IN")}
                </h3>

                <p className="wishlist-stock">
                  {Number(product.stock || 0) > 0
                    ? "In Stock"
                    : "Out of Stock"}
                </p>

                <button
                  className="wishlist-cart-btn"
                  onClick={() => handleAddToCart(product)}
                  disabled={Number(product.stock || 0) <= 0}
                >
                  Add to Cart
                </button>

                <button
                  className="wishlist-delete-btn"
                  onClick={() => handleRemove(product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;