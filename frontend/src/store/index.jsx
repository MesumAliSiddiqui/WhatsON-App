import { configureStore } from '@reduxjs/toolkit';
import adminReducer from './slices/adminSlice';
import eventsReducer from './slices/eventsSlice';
import profileReducer from './slices/profileSlice';
import authReducer from './slices/authSlice';
import notificationsReducer from './slices/notificationsSlice'; // 1. Import the new reducer

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    events: eventsReducer,
    profile: profileReducer,
    auth: authReducer,
    notifications: notificationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});