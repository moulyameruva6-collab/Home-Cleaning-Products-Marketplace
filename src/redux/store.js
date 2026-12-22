
import { configureStore } from "@reduxjs/toolkit";

import cartReducer from "./slices/cartSlice";
import wishlistReducer from "./slices/wishlistSlice";
import productReducer from "./slices/productSlice";
import userReducer from "./slices/userSlice";
import orderReducer from "./slices/orderSlice";

const loadData = (key, fallback = []) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const loadCurrentUser = () => {
  try {
    const data = localStorage.getItem("cleanNestCurrentUser");
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const savedCurrentUser = loadCurrentUser();

const preloadedState = {
  products: {
    items: loadData("cleanNestProducts"),
    searchTerm: "",
    selectedCategory: "",
  },

  wishlist: {
    items: loadData("cleanNestWishlist"),
  },

  orders: {
    items: loadData("cleanNestOrders"),
  },

  user: {
    users: loadData("cleanNestUsers"),
    currentUser: savedCurrentUser,
    isLoggedIn: !!savedCurrentUser,
  },
};

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productReducer,
    user: userReducer,
    orders: orderReducer,
  },

  preloadedState,
});

store.subscribe(() => {
  try {
    const state = store.getState();

    localStorage.setItem(
      "cleanNestProducts",
      JSON.stringify(state.products.items)
    );

    localStorage.setItem(
      "cleanNestWishlist",
      JSON.stringify(state.wishlist.items)
    );

    localStorage.setItem(
      "cleanNestOrders",
      JSON.stringify(state.orders.items)
    );

    localStorage.setItem(
      "cleanNestUsers",
      JSON.stringify(state.user.users)
    );

    localStorage.setItem(
      "cleanNestCart",
      JSON.stringify(state.cart.items)
    );
  } catch (error) {
    console.error("Unable to save data:", error);
  }
});
