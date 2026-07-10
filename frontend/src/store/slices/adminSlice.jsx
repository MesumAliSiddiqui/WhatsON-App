import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Alert } from 'react-native';

const BASE_URL = 'http://192.168.100.228:3000/api/admin';
const EVENT_URL = 'http://192.168.100.228:3000/api/events';

// Thunk: Fetch Categories Pipeline
export const fetchCategoriesPipeline = createAsyncThunk(
  'admin/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${BASE_URL}/categories`);
      const result = await response.json();
      return result.status === 'Success' ? result.data : [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunk: Master Data Extractor
export const fetchAdminDashboardData = createAsyncThunk(
  'admin/fetchDashboardData',
  async (selectedCity, { rejectWithValue }) => {
    try {
      const cityQuery = selectedCity === 'All' ? '' : `?city=${selectedCity}`;
      const [statsRes, venueRes, catRes, cityRes, userRes, eventRes] = await Promise.all([
        fetch(`${BASE_URL}/dashboard`),
        fetch(`${BASE_URL}/venues${cityQuery}`),
        fetch(`${BASE_URL}/categories`),
        fetch(`${BASE_URL}/cities`),
        fetch(`${BASE_URL}/users`),
        fetch(EVENT_URL)
      ]);

      if (!statsRes.ok || !venueRes.ok || !catRes.ok || !cityRes.ok || !userRes.ok || !eventRes.ok) {
        throw new Error('One or more structural endpoints failed to fetch data.');
      }

      const statsJson = await statsRes.json();
      const venueJson = await venueRes.json();
      const catJson = await catRes.json();
      const cityJson = await cityRes.json();
      const userJson = await userRes.json();
      const eventJson = await eventRes.json();

      let allEvents = [];
      let todaysEventsCount = 0;
      if (eventJson.status === 'Success') {
        allEvents = eventJson.data;
        const today = new Date().toISOString().split('T')[0];
        todaysEventsCount = allEvents.filter(event => {
          if (!event.createdAt) return false;
          return event.createdAt.split('T')[0] === today;
        }).length;
      }

      return {
        adminStats: statsJson.data,
        venues: venueJson.data,
        categories: catJson.data,
        cities: cityJson.data,
        users: userJson.data,
        allEvents,
        todaysEventsCount
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunks: Add, Delete, Modify
export const addAdminItem = createAsyncThunk('admin/addItem', async ({ type, name, selectedCity }, { dispatch, rejectWithValue }) => {
  try {
    const response = await fetch(`${BASE_URL}/${type.toLowerCase()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    if (!response.ok) throw new Error('Failed to insert new item.');
    dispatch(fetchAdminDashboardData(selectedCity));
    return true;
  } catch (error) { return rejectWithValue(error.message); }
});

export const deleteAdminItem = createAsyncThunk('admin/deleteItem', async ({ type, id, selectedCity }, { dispatch, rejectWithValue }) => {
  try {
    const response = await fetch(`${BASE_URL}/${type.toLowerCase()}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Deletion failed.');
    dispatch(fetchAdminDashboardData(selectedCity));
    return true;
  } catch (error) { return rejectWithValue(error.message); }
});

export const modifyUserPrivileges = createAsyncThunk('admin/modifyUserPrivileges', async ({ userId, action, selectedCity }, { dispatch, rejectWithValue }) => {
  try {
    const response = await fetch(`${BASE_URL}/users/${userId}`, {
      method: action === 'delete' ? 'DELETE' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: action === 'delete' ? null : JSON.stringify({ status: action })
    });
    if (!response.ok) throw new Error('Status change failed.');
    dispatch(fetchAdminDashboardData(selectedCity));
    return true;
  } catch (error) { return rejectWithValue(error.message); }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    adminStats: { totalVenues: 0, totalUsers: 0, totalBookings: 0, totalViews: 0 },
    venues: [],
    categories: [],
    cities: [],
    users: [],
    allEvents: [],
    todaysEventsCount: 0,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Handle fetchCategoriesPipeline
      .addCase(fetchCategoriesPipeline.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      // Handle Dashboard Data
      .addCase(fetchAdminDashboardData.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchAdminDashboardData.fulfilled, (state, action) => {
        state.loading = false;
        state.adminStats = action.payload.adminStats;
        state.venues = action.payload.venues;
        state.categories = action.payload.categories;
        state.cities = action.payload.cities;
        state.users = action.payload.users;
        state.allEvents = action.payload.allEvents;
        state.todaysEventsCount = action.payload.todaysEventsCount;
      })
      .addCase(fetchAdminDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;