
import { createSlice } from "@reduxjs/toolkit";

const orderSlice = createSlice({
  name: "orders",

  initialState: {
    items: [],
  },

  reducers: {
    placeOrder: (state, action) => {
      const order = action.payload;

      state.items.push({
        ...order,
        id: Date.now(),
        status: "Pending",
        paymentStatus:
          order.paymentMethod === "Online Payment" ||
          order.paymentMethod === "Online"
            ? order.paymentStatus || "Pending"
            : "Not Paid",
        date: new Date().toISOString(),
      });
    },

    updateOrderStatus: (state, action) => {
      const order = state.items.find(
        (item) =>
          String(item.id) === String(action.payload.id)
      );

      if (order) {
        order.status = action.payload.status;
      }
    },

    updatePaymentStatus: (state, action) => {
      const order = state.items.find(
        (item) =>
          String(item.id) === String(action.payload.id)
      );

      if (order) {
        order.paymentStatus = action.payload.paymentStatus;
      }
    },

    clearOrders: (state) => {
      state.items = [];
    },
  },
});

export const {
  placeOrder,
  updateOrderStatus,
  updatePaymentStatus,
  clearOrders,
} = orderSlice.actions;

export default orderSlice.reducer;
