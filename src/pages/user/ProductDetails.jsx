import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";
import { addToWishlist } from "../../redux/slices/wishlistSlice";
import "../../styles/ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const products = useSelector((state) => state.products.items);

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  if (!product) {
    return (
      <div className="product-not-found">
        <h2>Product Not Found</h2>
        <p>This product is not available.</p>
        <Link to="/products">Back to Products</Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        ...product,
        quantity: quantity,
      })
    );

    setMessage("Product added to cart successfully!");
  };

  const handleWishlist = () => {
    dispatch(addToWishlist(product));
    setMessage("Product added to wishlist!");
  };

  return (
    <div className="product-details-page">
      <div className="details-breadcrumb">
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> /
        <span> {product.name}</span>
      </div>

      <div className="product-details-container">
        <div className="details-image-section">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="details-product-image"
            />
          ) : (
            <div className="details-image-placeholder">🧴</div>
          )}
        </div>

        <div className="details-info">
          <span className="details-category">
            {product.category || "Home Cleaning"}
          </span>

          <h1>{product.name}</h1>

          <div className="details-price">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </div>

          <p className="details-description">
            {product.description ||
              "A quality home cleaning product to keep your home fresh, clean and hygienic."}
          </p>

          <p className="details-stock">
            {Number(product.stock || 0) > 0
              ? `In Stock: ${product.stock} items`
              : "Out of Stock"}
          </p>

          {message && (
            <p className="details-message">{message}</p>
          )}

          {Number(product.stock || 0) > 0 && (
            <>
              <div className="details-quantity">
                <span>Quantity:</span>

                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  -
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={() =>
                    setQuantity(
                      Math.min(Number(product.stock), quantity + 1)
                    )
                  }
                  disabled={quantity >= Number(product.stock)}
                >
                  +
                </button>
              </div>

              <div className="details-buttons">
                <button
                  className="details-cart-btn"
                  onClick={handleAddToCart}
                >
                  Add to Cart
                </button>

                <button
                  className="details-wishlist-btn"
                  onClick={handleWishlist}
                >
                  ♡ Wishlist
                </button>
              </div>
            </>
          )}

          <div className="details-features">
            <p>🚚 Free delivery on orders above ₹499</p>
            <p>↩️ Easy 7-day returns</p>
            <p>🔒 Secure checkout</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;