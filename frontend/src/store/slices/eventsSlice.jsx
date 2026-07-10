import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EVENT_URL = 'http://192.168.100.228:3000/api/events';
const normalizeKey = (str) => str.toLowerCase().replace(/[^a-z]/g, '').trim();

// Thunk: Master Fetcher for all upcoming events
export const fetchAllEventsPipeline = createAsyncThunk(
  'events/fetchAllEventsPipeline',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(EVENT_URL);
      if (!response.ok) throw new Error('Failed to capture active events stream.');
      
      const json = await response.json();
      if (json.status !== 'Success') throw new Error('API returned unsuccessful status.');

      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const upcomingEvents = json.data.filter(item => {
        if (!item.date) return false;
        const [month, day, year] = item.date.split('/').map(Number);
        const eventDate = new Date(year, month - 1, day);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= startOfToday;
      });

      const dynamicCounts = {};
      upcomingEvents.forEach(item => {
        if (item.category) {
          const key = normalizeKey(item.category);
          dynamicCounts[key] = (dynamicCounts[key] || 0) + 1;
        }
      });

      const liveMusicEvents = upcomingEvents.filter(e => 
        normalizeKey(e.category) === 'livemusic'
      );

      return { upcomingEvents, dynamicCounts, liveMusicEvents };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunk: Fetch events created by the logged-in user
export const fetchUserEventsPipeline = createAsyncThunk(
  'events/fetchUserEventsPipeline',
  async (_, { rejectWithValue }) => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const directUserName = await AsyncStorage.getItem('userName');
      
      let identifier = null;
      if (userData) {
        const parsed = JSON.parse(userData);
        identifier = parsed.userName || parsed.name || parsed.id;
      }
      if (!identifier && directUserName) identifier = directUserName;
      
      if (!identifier) return [];

      const response = await fetch(`${EVENT_URL}/creator/${identifier}`);
      const result = await response.json();
      
      return result.status === 'Success' ? result.data : [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createEventPipeline = createAsyncThunk(
  'events/createEvent',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://192.168.100.228:3000/api/events/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      return result.status === 'Success' ? result : rejectWithValue(result);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const eventsSlice = createSlice({
  name: 'events',
  initialState: {
    upcomingEvents: [],
    userEvents: [],
    liveMusicEvents: [],
    dynamicCounts: {},
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Master Pipeline
      .addCase(fetchAllEventsPipeline.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllEventsPipeline.fulfilled, (state, action) => {
        state.loading = false;
        state.upcomingEvents = action.payload.upcomingEvents;
        state.dynamicCounts = action.payload.dynamicCounts;
        state.liveMusicEvents = action.payload.liveMusicEvents;
      })
      .addCase(fetchAllEventsPipeline.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // User Events Pipeline
      .addCase(fetchUserEventsPipeline.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserEventsPipeline.fulfilled, (state, action) => {
        state.loading = false;
        state.userEvents = action.payload;
      })
      .addCase(fetchUserEventsPipeline.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default eventsSlice.reducer;