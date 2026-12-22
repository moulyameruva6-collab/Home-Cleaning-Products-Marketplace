
import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  removeFromCart,
  updateQuantity,
} from "../../redux/slices/cartSlice";
import "../../styles/Cart.css";

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);

  const total = cartItems.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity || 1),
    0
  );

  const handleBuyNow = (item) => {
    sessionStorage.setItem(
      "cleanNestCheckoutItemIds",
      JSON.stringify([String(item.id)])
    );

    navigate("/checkout?buyNow=true");
  };

  const handleProceedToCheckout = () => {
    sessionStorage.removeItem("cleanNestCheckoutItemIds");
    navigate("/checkout");
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h2>Your Shopping Cart</h2>
        <p>Your cart is empty!</p>
        <Link to="/products">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <h2>Your Shopping Cart</h2>

      <div className="cart-items">
        {cartItems.map((item) => (
          <div className="cart-item" key={item.id}>
            <div>
              <h3>{item.name}</h3>
              <p>₹{item.price}</p>
            </div>

            <div className="cart-quantity">
              <button
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      id: item.id,
                      quantity: Math.max(
                        1,
                        Number(item.quantity || 1) - 1
                      ),
                    })
                  )
                }
              >
                -
              </button>

              <span>{item.quantity || 1}</span>

              <button
                onClick={() =>
                  dispatch(
                    updateQuantity({
                      id: item.id,
                      quantity: Number(item.quantity || 1) + 1,
                    })
                  )
                }
              >
                +
              </button>
            </div>

            <button
              className="remove-cart"
              onClick={() => dispatch(removeFromCart(item.id))}
            >
              Remove
            </button>

            <button
              type="button"
              className="buy-now-btn"
              onClick={() => handleBuyNow(item)}
            >
              Buy Now
            </button>
          </div>
        ))}
      </div>

      <div className="cart-total">
        <h3>Total: ₹{total.toLocaleString("en-IN")}</h3>

        <button
          type="button"
          onClick={handleProceedToCheckout}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default Cart;
