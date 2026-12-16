import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types';

type AuthState = {
  user: User | null;
  token: string | null;
  initialized: boolean;
};

const storedToken = localStorage.getItem('auth_token');

const initialState: AuthState = {
  user: null,
  token: storedToken,
  initialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: User; token: string }>) {
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('auth_token', action.payload.token);
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('auth_token');
    },
    setInitialized(state, action: PayloadAction<boolean>) {
      state.initialized = action.payload;
    },
  },
});

export const { setCredentials, setUser, logout, setInitialized } = authSlice.actions;
export default authSlice.reducer;