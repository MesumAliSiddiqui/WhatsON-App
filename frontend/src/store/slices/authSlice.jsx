import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Pipeline Action 1: Dispatches recovery key requests to your server endpoint
export const requestPasswordResetOTP = createAsyncThunk(
  'auth/requestPasswordResetOTP',
  async (email, { rejectWithValue }) => {
    try {
      const response = await fetch('http://192.168.100.228:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.toLowerCase().trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Email verification failed.');
      }
      return { email, message: data.message || 'OTP code sent successfully!' };
    } catch (error) {
      return rejectWithValue('Network connection lost. Please try again.');
    }
  }
);

// Pipeline Action 2: Verifies entered passcode validation
export const verifyPasswordResetOTP = createAsyncThunk(
  'auth/verifyPasswordResetOTP',
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const response = await fetch('http://192.168.100.228:3000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();
      if (!response.ok) {
        return rejectWithValue(data.message || 'Incorrect verification code.');
      }
      return data;
    } catch (error) {
      return rejectWithValue('Server validation failed.');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    recoveryEmail: '',
    loading: false,
    error: null,
  },
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Request Cases
      .addCase(requestPasswordResetOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(requestPasswordResetOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.recoveryEmail = action.payload.email;
      })
      .addCase(requestPasswordResetOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Verification Cases
      .addCase(verifyPasswordResetOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyPasswordResetOTP.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(verifyPasswordResetOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;