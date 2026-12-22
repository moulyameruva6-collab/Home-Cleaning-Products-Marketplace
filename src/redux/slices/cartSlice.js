
import { createSlice } from "@reduxjs/toolkit";

// Load cart from LocalStorage
const loadCart = () => {
  try {
    const savedCart = localStorage.getItem("cleanNestCart");
    return savedCart ? JSON.parse(savedCart) : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    items: loadCart(),
  },

  reducers: {
    addToCart: (state, action) => {
      const product = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (product) {
        product.quantity += 1;
      } else {
        state.items.push({
          ...action.payload,
          quantity: 1,
        });
      }
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    updateQuantity: (state, action) => {
      const product = state.items.find(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (product) {
        product.quantity = Math.max(
          1,
          Number(action.payload.quantity)
        );
      }
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
