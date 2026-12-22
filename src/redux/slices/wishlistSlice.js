
import { createSlice } from "@reduxjs/toolkit";

const loadWishlist = () => {
  try {
    const saved = localStorage.getItem("cleanNestWishlist");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState: {
    items: loadWishlist(),
  },

  reducers: {
    addToWishlist: (state, action) => {
      const exists = state.items.some(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (!exists) {
        state.items.push(action.payload);
      }
    },

    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    toggleWishlist: (state, action) => {
      const exists = state.items.some(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (exists) {
        state.items = state.items.filter(
          (item) => String(item.id) !== String(action.payload.id)
        );
      } else {
        state.items.push(action.payload);
      }
    },
  },
});

export const {
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
