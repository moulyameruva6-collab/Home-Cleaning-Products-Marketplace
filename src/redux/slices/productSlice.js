
import { createSlice } from "@reduxjs/toolkit";

const loadProducts = () => {
  try {
    const savedProducts = localStorage.getItem("cleanNestProducts");
    return savedProducts ? JSON.parse(savedProducts) : [];
  } catch {
    return [];
  }
};

const initialState = {
  items: loadProducts(),
  searchTerm: "",
  selectedCategory: "",
};

const productSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    setProducts: (state, action) => {
      state.items = action.payload;
    },

    addProduct: (state, action) => {
      state.items.push(action.payload);
    },

    updateProduct: (state, action) => {
      const index = state.items.findIndex(
        (item) => String(item.id) === String(action.payload.id)
      );

      if (index !== -1) {
        state.items[index] = {
          ...state.items[index],
          ...action.payload,
        };
      }
    },

    deleteProduct: (state, action) => {
      state.items = state.items.filter(
        (item) => String(item.id) !== String(action.payload)
      );
    },

    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },

    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
  },
});

export const {
  setProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  setSearchTerm,
  setCategory,
} = productSlice.actions;

export default productSlice.reducer;
