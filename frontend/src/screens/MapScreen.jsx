import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  TextInput,
  Platform,
  ActivityIndicator,
  Keyboard,
  StatusBar,
  Dimensions
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useFocusEffect } from '@react-navigation/native';
// --- REDUX SYSTEM ARCHITECTURE IMPORTS ---
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice.jsx';

const { width } = Dimensions.get('window');

const MapScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  // 1. Pull downstream global data structures from the events slice
  const { upcomingEvents, loading: storeLoading } = useSelector((state) => state.events);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState({
    latitude: 24.8607,
    longitude: 67.0011,
    latitudeDelta: 5.0, 
    longitudeDelta: 5.0,
  });

  // Automatically triggers whenever the view comes back into active user focus
  useFocusEffect(
    useCallback(() => {
      setSearchQuery('');
      setVisibleCount(6);
      
      // Load standard backend collection pipeline via store thunk
      loadGlobalMapEvents();

      return () => {};
    }, [upcomingEvents.length])
  );

  // --- 2. PIPELINE HANDLERS ---
  const loadGlobalMapEvents = async (searchCity = '') => {
    try {
      setLoading(true);
      setVisibleCount(6);

      let dataPool = [];

      // If a specific city string is provided, handle the specific filter query inline
      if (searchCity.trim()) {
        const encodedCity = encodeURIComponent(searchCity.trim());
        const response = await fetch(`http://192.168.100.228:3000/api/events/search?city=${encodedCity}`);
        const json = await response.json();
        if (json.status === 'Success') {
          dataPool = json.data;
        }
      } else {
        // Fallback or default view checks if the global store has been populated yet
        if (upcomingEvents.length === 0) {
          const result = await dispatch(fetchAllEventsPipeline()).unwrap();
          dataPool = result || [];
        } else {
          dataPool = upcomingEvents;
        }
      }

      // Filter and clean upcoming instances
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const validUpcoming = dataPool.filter(event => {
        if (!event.date) return false;
        const [month, day, year] = event.date.split('/').map(Number);
        const eventDate = new Date(year, month - 1, day);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= startOfToday;
      });

      setEvents(validUpcoming);

      // Adjust viewport layout positioning to match coordinates seamlessly
      if (validUpcoming.length > 0) {
        const firstValidEvent = validUpcoming.find(e => e.coordinates && e.coordinates.latitude);
        if (firstValidEvent) {
          const { latitude, longitude } = firstValidEvent.coordinates;
          const isCountrySearch = searchCity.toLowerCase() === 'pakistan';
          setRegion({
            latitude: latitude,
            longitude: longitude,
            latitudeDelta: isCountrySearch ? 10.0 : 0.0922,
            longitudeDelta: isCountrySearch ? 10.0 : 0.0421,
          });
        }
      }
    } catch (error) {
      console.error("Map Screen synchronization failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreEvents = () => {
    if (visibleCount < events.length) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => prev + 6);
        setLoadingMore(false);
      }, 800);
    }
  };

  const handleSearch = () => {
    Keyboard.dismiss();
    loadGlobalMapEvents(searchQuery);
  };

  const navigateToDetails = (item) => {
    navigation.navigate('Inside', { eventData: item });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.notifCircle} onPress={() => navigation.navigate('Notifications')}>
            <Image source={require('../../assets/icons/Doorbell.png')} style={styles.bellIcon} />
          </TouchableOpacity>
        </View>

        <Text style={styles.mainTitle}>Map</Text>

        <View style={styles.searchBar}>
          <Image source={require('../../assets/icons/Search.png')} style={styles.searchIcon} />
          <TextInput 
            placeholder="Search city, area or country..." 
            placeholderTextColor="#999" 
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch} 
            returnKeyType="search"
          />
        </View>

        <View style={styles.mapContainer}>
          {loading ? (
            <View style={styles.loaderCenter}>
                <ActivityIndicator size="large" color="#008E6D" />
            </View>
          ) : (
            <MapView
              provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : null}
              style={styles.map}
              region={region}
              onRegionChangeComplete={(reg) => setRegion(reg)}
            >
              {events.map((event) => (
                event.coordinates?.latitude && (
                  <Marker
                    key={event._id || event.id}
                    coordinate={{
                      latitude: event.coordinates.latitude,
                      longitude: event.coordinates.longitude,
                    }}
                    title={event.title}
                    description={event.location}
                    onCalloutPress={() => navigateToDetails(event)}
                  />
                )
              ))}
            </MapView>
          )}
        </View>

        <Text style={styles.sectionTitle}>
            {loading ? "Searching..." : `${events.length} Events Found`}
        </Text>

        {events.slice(0, visibleCount).map((item) => (
          <TouchableOpacity 
            key={item._id || item.id} 
            style={styles.eventCard} 
            onPress={() => navigateToDetails(item)}
            activeOpacity={0.7}
          >
            <Image 
              source={item.image ? { uri: item.image } : require('../../assets/images/image15.png')} 
              style={styles.cardImage} 
            />
            <View style={styles.cardInfo}>
              <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.eventSubText} numberOfLines={1}>{item.location}</Text>
              <Text style={styles.eventSubText}>{item.date} - {item.time}</Text>
            </View>
            <View style={styles.priceContainer}>
              <Text style={styles.priceText}>
                {item.price === '0' || !item.price ? 'Free' : `£${item.price}`}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {visibleCount < events.length && (
          <View style={styles.loadMoreContainer}>
            {loadingMore ? (
              <ActivityIndicator size="small" color="#008E6D" />
            ) : (
              <TouchableOpacity style={styles.loadMoreButton} onPress={loadMoreEvents}>
                <Text style={styles.loadMoreText}>Load More Events</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20, marginTop: 40},
  header: { 
    flexDirection: 'row', 
    justify: 'space-between', 
    alignItems: 'center',
    marginTop: Platform.OS === 'android' ? 10 : 0,
    paddingVertical: 10
  },
  backText: { fontSize: 16, color: '#003D3D', fontWeight: 'bold' },
  notifCircle: { width: 40, height: 40, backgroundColor: '#018E6E', borderRadius: 20, justifyContent: 'center', alignItems: 'center', left: 250 },
  bellIcon: { width: 22, height: 22, tintColor: '#FFF' },
  mainTitle: { fontSize: 32, fontWeight: 'bold', color: '#008E6D', marginTop: 5 },
  searchBar: { flexDirection: 'row', backgroundColor: '#001D1D', borderRadius: 25, height: 50, alignItems: 'center', paddingHorizontal: 15, marginTop: 20 },
  searchIcon: { width: 18, height: 18, tintColor: '#FFF', marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF' },
  mapContainer: { height: 200, borderRadius: 20, overflow: 'hidden', marginTop: 20, backgroundColor: '#EEE' },
  loaderCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  map: { width: '100%', height: '100%' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#001D1D', marginTop: 25, marginBottom: 15 },
  eventCard: { flexDirection: 'row', backgroundColor: '#001D1D', borderRadius: 15, padding: 12, marginBottom: 10, alignItems: 'center' },
  cardImage: { width: 60, height: 60, borderRadius: 10 },
  cardInfo: { flex: 1, marginLeft: 12 },
  eventTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  eventSubText: { color: '#CCC', fontSize: 10, marginTop: 2 },
  priceContainer: { alignItems: 'flex-end', marginLeft: 5 },
  priceText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  loadMoreContainer: { marginVertical: 20, alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#008E6D' },
  loadMoreText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});

export default MapScreen;