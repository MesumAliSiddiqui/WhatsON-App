import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://192.168.100.228:3000';

export const fetchNotificationsPipeline = createAsyncThunk(
  'notifications/fetchNotificationsPipeline',
  async (userName, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/notifications/${userName}`);
      const result = await response.json();
      if (result.status === 'Success') return result.data;
      return rejectWithValue(result.message || 'Failed to fetch');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteNotificationsPipeline = createAsyncThunk(
  'notifications/deleteNotificationsPipeline',
  async ({ ids, userName }, { dispatch, rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/api/notifications/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids })
      });
      const result = await response.json();
      if (response.ok) {
        // Refetch clean list directly after deletion completes
        dispatch(fetchNotificationsPipeline(userName));
        return ids;
      }
      return rejectWithValue(result.message || 'Could not delete');
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationsPipeline.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotificationsPipeline.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchNotificationsPipeline.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default notificationsSlice.reducer;