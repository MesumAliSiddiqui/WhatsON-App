import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Screen Imports
import SplashScreen from '../screens/SplashScreen';
import DiscoverScreen from '../screens/DiscoverScreen';
import VenueLoginScreen from '../screens/VenueLoginScreen';
import AdminPanelScreen from '../screens/AdminPanelScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SearchScreen from '../screens/SearchScreen';
import MapScreen from '../screens/MapScreen';
import RegisterScreen from '../screens/RegisterScreen';
import BrowseScreen from '../screens/BrowseScreen';
import NotificationScreen from '../screens/NotificationScreen';
import NotificationSettingScreen from '../screens/NotificationSettingScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import SavedEventsScreen from '../screens/SavedEventsScreen';
import LocationScreen from '../screens/Location';
import HelpSupportScreen from '../screens/Help&SupportScreen';
import InsideScreen from '../screens/InsideScreen';
import LiveMusicScreen from '../screens/LiveMusicScreen';
import DjNightScreen from '../screens/DjNight';
import FoodDrinkScreen from '../screens/Food&Drink';
import EventsScreen from '../screens/EventsScreen';
import ClubScreen from '../screens/Club';
import FeaturedScreen from '../screens/FeaturedScreen';
import CreateEventScreen from '../screens/CreateEventScreen';
import ComedyScreen from '../screens/ComedyScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import NearbyScreen from '../screens/NearByEventScreen';

import CustomFooter from '../components/CustomFooter';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomFooter {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
      <Tab.Screen name="Browse" component={BrowseScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com',
      offlineAccess: true,
    });

    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#008E6D" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName="Splash"
      >
        {/* Splash Always First */}
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
        />

        {/* Main Tabs */}
        <Stack.Screen
          name="Main"
          component={MainTabs}
        />

        {/* Auth Screens */}
        <Stack.Screen
          name="Login"
          component={VenueLoginScreen}
        />

        <Stack.Screen
          name="RegisterVenue"
          component={RegisterScreen}
        />

        <Stack.Screen
          name="Forgot"
          component={ForgotPasswordScreen}
        />

        <Stack.Screen
          name="Reset"
          component={ResetPasswordScreen}
        />

        {/* Sub Screens */}
        <Stack.Screen
          name="Notifications"
          component={NotificationScreen}
        />

        <Stack.Screen
          name="NotificationSetting"
          component={NotificationSettingScreen}
        />

        <Stack.Screen
          name="AdminPanel"
          component={AdminPanelScreen}
        />

        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
        />

        <Stack.Screen
          name="SavedEvents"
          component={SavedEventsScreen}
        />

        <Stack.Screen
          name="Location"
          component={LocationScreen}
        />

        <Stack.Screen
          name="HelpSupport"
          component={HelpSupportScreen}
        />

        <Stack.Screen
          name="Inside"
          component={InsideScreen}
        />

        <Stack.Screen
          name="Music"
          component={LiveMusicScreen}
        />

        <Stack.Screen
          name="DJ"
          component={DjNightScreen}
        />

        <Stack.Screen
          name="FoodDrink"
          component={FoodDrinkScreen}
        />

        <Stack.Screen
          name="Events"
          component={EventsScreen}
        />

        <Stack.Screen
          name="Club"
          component={ClubScreen}
        />

        <Stack.Screen
          name="Feature"
          component={FeaturedScreen}
        />

        <Stack.Screen
          name="Comedy"
          component={ComedyScreen}
        />

        <Stack.Screen
          name="Edit"
          component={CreateEventScreen}
        />

        <Stack.Screen
          name="NearBy"
          component={NearbyScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
});