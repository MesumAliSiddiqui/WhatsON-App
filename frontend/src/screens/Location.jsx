import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  SafeAreaView, TextInput, StatusBar, Alert, ActivityIndicator, 
  Platform, PermissionsAndroid
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';

const LocationScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [availableCities, setAvailableCities] = useState([]); 
  const isMounted = useRef();

  const GOOGLE_API_KEY = 'AIzaSyB5_sDpbup8CuI_AWOcEGg5cj76kXcFuMw';

  useEffect(() => {
    isMounted.current = true;
    fetchDatabaseCities(); 
    return () => { isMounted.current = false; };
  }, []);

  const fetchDatabaseCities = async () => {
    try {
      const response = await fetch('http://192.168.100.228:3000/api/admin/cities');
      const json = await response.json();
      if (json.status === 'Success' && isMounted.current) {
        setAvailableCities(json.data);
      }
    } catch (error) {
      console.log("Error fetching cities:", error);
    }
  };

  const handleUseCurrentLocation = async () => {
    if (loading) return;

    if (Platform.OS === 'android') {
      try {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        
        if (!hasPermission) {
          const status = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          if (status !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert("Permission Denied", "Please enable location in settings.");
            return;
          }
        }
      } catch (err) {
        return;
      }
    }

    setLoading(true);

    setTimeout(() => {
      if (!isMounted.current) return;

      Geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API_KEY}`
            );
            const data = await response.json();

            if (data.status === 'OK') {
              const addressComponents = data.results[0].address_components;
              const cityComponent = addressComponents.find(comp => 
                comp.types.includes('locality') || comp.types.includes('administrative_area_level_2')
              );

              if (cityComponent) {
                const cityName = cityComponent.long_name;
                await selectAndSaveLocation(cityName);
              } else {
                Alert.alert("Location Error", "Could not detect city name.");
                setLoading(false);
              }
            } else {
              setLoading(false);
              Alert.alert("API Error", "Google Geocoding failed.");
            }
          } catch (error) {
            setLoading(false);
          }
        },
        (error) => {
          if (isMounted.current) {
            setLoading(false);
            Alert.alert("Location Error", "Please ensure GPS is enabled.");
          }
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 }
      );
    }, 1000);
  };

  const selectAndSaveLocation = async (cityName) => {
  try {
    setLoading(true);
    const storedUserName = await AsyncStorage.getItem('userName'); 

    if (storedUserName) {
      const response = await fetch('http://192.168.100.228:3000/api/events/update-location', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          userName: storedUserName, 
          location: cityName 
        }),
      });

      const result = await response.json();
      console.log("Server Sync Result:", result);
    }

    await AsyncStorage.setItem('user_location', cityName);
    
    if (isMounted.current) {
      setLoading(false);
    }
  } catch (error) {
    console.log("Location Save Error:", error);
    if (isMounted.current) setLoading(false);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        {loading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color="#008E6D" />
            <Text style={styles.loaderText}>Processing Location...</Text>
          </View>
        )}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.notificationCircle} onPress={() => navigation.navigate('Notifications')}>
            <Image source={require('../../assets/icons/Doorbell.png')} style={styles.bellIcon} />
          </TouchableOpacity>
        </View>
        <Text style={styles.mainTitle}>Location</Text>
        <Text style={styles.subTitle}>Find events near you</Text>
        <TouchableOpacity style={styles.currentLocationButton} onPress={handleUseCurrentLocation} disabled={loading}>
          <Image source={require('../../assets/icons/pin.png')} style={styles.locationPinIcon} />
          <Text style={styles.currentLocationText}>Use My Current Location</Text>
        </TouchableOpacity>
        <View style={styles.searchBarWrapper}>
          <Image source={require('../../assets/icons/Search.png')} style={styles.searchIcon} />
          <TextInput 
            style={styles.input} 
            placeholder="Search for a city..." 
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <View style={styles.listSection}>
          {availableCities
            .filter(r => (r.name || '').toLowerCase().includes(searchQuery.toLowerCase()))
            .map((region) => (
              <TouchableOpacity 
                key={region._id || region.id} 
                style={styles.listItem} 
                onPress={() => selectAndSaveLocation(region.name)}
              >
                <Text style={styles.regionNameText}>{region.name}</Text>
                <Image source={require('../../assets/icons/Right-Arrow.png')} style={styles.arrowIcon} />
              </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  loaderOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.7)', zIndex: 1000, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 10, color: '#008E6D', fontWeight: 'bold' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40, marginTop: 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backText: { color: '#001D1D', fontSize: 16, fontWeight: 'bold' },
  notificationCircle: { width: 40, height: 40, backgroundColor: '#008E6D', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bellIcon: { width: 20, height: 20, tintColor: '#FFFFFF' },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#008E6D', marginTop: 10 },
  subTitle: { fontSize: 14, color: '#666666', marginBottom: 25 },
  currentLocationButton: { flexDirection: 'row', backgroundColor: '#008E6D', borderRadius: 25, height: 55, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  locationPinIcon: { width: 16, height: 16, tintColor: '#FFFFFF', marginRight: 10 },
  currentLocationText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  searchBarWrapper: { flexDirection: 'row', backgroundColor: '#F5F5F5', borderRadius: 15, alignItems: 'center', paddingHorizontal: 15, height: 50, marginBottom: 25 },
  searchIcon: { width: 18, height: 18, tintColor: '#AAAAAA', marginRight: 10 },
  input: { flex: 1, height: 50, color: '#000' },
  listSection: { borderTopWidth: 1, borderTopColor: '#F0F0F0' },
  listItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  regionNameText: { fontSize: 16, color: '#001D1D' },
  arrowIcon: { width: 12, height: 12, tintColor: '#008E6D' },
});

export default LocationScreen;