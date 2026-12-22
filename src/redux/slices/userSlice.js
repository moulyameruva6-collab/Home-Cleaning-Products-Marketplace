
import { createSlice } from "@reduxjs/toolkit";

// Load registered users
const loadUsers = () => {
  try {
    const savedUsers = localStorage.getItem("cleanNestUsers");
    return savedUsers ? JSON.parse(savedUsers) : [];
  } catch {
    return [];
  }
};

// Restore logged-in user after page reload
const loadCurrentUser = () => {
  try {
    const savedUser = localStorage.getItem("cleanNestCurrentUser");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

const savedCurrentUser = loadCurrentUser();

const initialState = {
  users: loadUsers(),
  currentUser: savedCurrentUser,
  isLoggedIn: !!savedCurrentUser,
};

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    registerUser: (state, action) => {
      const exists = state.users.some(
        (user) =>
          user.email.toLowerCase() ===
          action.payload.email.toLowerCase()
      );

      if (!exists) {
        const newUser = {
          ...action.payload,
          id: Date.now(),
          role: "user",
        };

        state.users.push(newUser);

        localStorage.setItem(
          "cleanNestUsers",
          JSON.stringify(state.users)
        );
      }
    },

    loginUser: (state, action) => {
      state.currentUser = action.payload;
      state.isLoggedIn = true;

      localStorage.setItem(
        "cleanNestCurrentUser",
        JSON.stringify(action.payload)
      );
    },

    logoutUser: (state) => {
      state.currentUser = null;
      state.isLoggedIn = false;

      localStorage.removeItem("cleanNestCurrentUser");
    },

    updateUser: (state, action) => {
      if (state.currentUser) {
        state.currentUser = {
          ...state.currentUser,
          ...action.payload,
        };

        const index = state.users.findIndex(
          (user) => user.id === state.currentUser.id
        );

        if (index !== -1) {
          state.users[index] = state.currentUser;
        }

        localStorage.setItem(
          "cleanNestUsers",
          JSON.stringify(state.users)
        );

        localStorage.setItem(
          "cleanNestCurrentUser",
          JSON.stringify(state.currentUser)
        );
      }
    },

    removeUser: (state, action) => {
      state.users = state.users.filter(
        (user) => String(user.id) !== String(action.payload)
      );

      localStorage.setItem(
        "cleanNestUsers",
        JSON.stringify(state.users)
      );
    },
  },
});

export const {
  registerUser,
  loginUser,
  logoutUser,
  updateUser,
  removeUser,
} = userSlice.actions;

export default userSlice.reducer;
