
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { login, getProfile } from "../../services/authService";

// Restore session
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue, signal }) => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        return { user: null, token: null };
      }

      const response = await getProfile(token, signal);

      return {
        user: response.data.user,
        token,
      };
    } catch (error) {
      localStorage.removeItem("token");
      return rejectWithValue(error.message);
    }
  }
);

// Login
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials, { rejectWithValue, signal }) => {
    try {
      const response = await login(credentials);
      const token = response.token;

      const profile = await getProfile(token, signal);

      localStorage.setItem("token", token);

      return {
        user: profile.data.user,
        token,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  token: null,
  loading: true,
  error: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
      state.isAuthenticated = false;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.loading = false;
        state.isAuthenticated = !!action.payload.token;
      })

      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.token = null;
        state.loading = false;
        state.isAuthenticated = false;
      })

      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.loading = false;
        state.isAuthenticated = true;
      })

      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
