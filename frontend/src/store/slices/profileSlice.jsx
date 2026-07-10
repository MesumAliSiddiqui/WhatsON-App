import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Thunk to fetch profile information
export const fetchProfile = createAsyncThunk(
  'profile/fetchProfile',
  async (userName, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://192.168.100.228:3000/api/profile/${userName}`);
      const result = await response.json();
      if (response.ok && result.data) {
        return result.data;
      }
      return rejectWithValue(result.message || 'Profile fetch failed');
    } catch (error) {
      return rejectWithValue('Network Error');
    }
  }
);

// Thunk to update profile information
export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (profilePayload, { rejectWithValue }) => {
    try {
      const response = await fetch('http://192.168.100.228:3000/api/profile/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profilePayload),
      });

      const result = await response.json();
      if (response.ok) {
        // Return full updated payload back to our state store
        return profilePayload;
      }
      return rejectWithValue(result.message || 'Save failed');
    } catch (error) {
      return rejectWithValue('Network error occurred during save.');
    }
  }
);

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Handlers
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      // Update Handlers
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload; // Updates global state with newest changes instantly
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default profileSlice.reducer;