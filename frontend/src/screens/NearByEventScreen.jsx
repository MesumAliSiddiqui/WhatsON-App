import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  StatusBar,
  Dimensions,
  ImageBackground,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const NearbyScreen = ({ navigation }) => {
  const [nearbyEvents, setNearbyEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH DATA FROM BACKEND ---
  useEffect(() => {
    const fetchNearbyEvents = async () => {
      try {
        setLoading(true);
        
        // 1. Get the saved location
        const savedLocation = await AsyncStorage.getItem('user_location');
        
        const response = await fetch('http://192.168.100.228:3000/api/events');
        const json = await response.json();
        
        if (json.status === 'Success' && Array.isArray(json.data)) {
          const now = new Date();
          const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

          const filtered = json.data.filter(event => {
            if (!event.date) return false;
            
            // Date Parsing
            const [month, day, year] = event.date.split('/').map(Number);
            const eventDate = new Date(year, month - 1, day);
            eventDate.setHours(0, 0, 0, 0);
            
            const isFutureDate = eventDate >= startOfToday;

            // 2. Location Filtering logic using .includes()
            // This checks if the event location contains the saved location string
            const isLocationMatch = savedLocation 
              ? (event.location && event.location.toLowerCase().includes(savedLocation.toLowerCase()))
              : true; 

            return isFutureDate && isLocationMatch;
          });

          setNearbyEvents(filtered);
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    const unsubscribe = navigation.addListener('focus', fetchNearbyEvents);
    return unsubscribe;
  }, [navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
            <Image source={require('../../assets/icons/Back.png')} style={styles.backChevron} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsCircle} onPress={() => navigation?.navigate('Notifications')}>
            <Image source={require('../../assets/icons/Doorbell.png')} style={styles.settingsIcon}  />
          </TouchableOpacity>
        </View>

        <Text style={styles.mainTitle}>Nearby Events</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#008E6D" style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.eventGrid}>
            {nearbyEvents.length > 0 ? (
              nearbyEvents.map((event) => (
                <TouchableOpacity 
                  key={event._id || Math.random().toString()} // Fallback key just in case
                  style={styles.gridCard} 
                  onPress={() => navigation?.navigate('Inside', { eventData: event })}
                >
                  <ImageBackground 
                    source={event.image ? { uri: event.image } : require('../../assets/images/image15.png')} 
                    style={styles.cardImage} 
                    imageStyle={styles.cardImageRadius}
                  >
                    <View style={styles.cardTextLayer}>
                      <Text style={styles.cardTitle} numberOfLines={1}>{event.title}</Text>
                      <View style={styles.logisticalRow}>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/pin.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>{event.location}</Text>
                        </View>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/time.png')} style={styles.logIcon} />
                          <Text style={styles.logText}>{event.time}</Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={{ color: '#666', textAlign: 'center', width: '100%', marginTop: 20 }}>
                No upcoming events found for your selected location.
              </Text>
            )}
          </View>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, marginTop: 40 },
  backButton: { flexDirection: 'row', alignItems: 'center' },
  backChevron: { width: 14, height: 14, marginRight: 5, tintColor: '#008E6D' },
  backText: { color: '#001D1D', fontSize: 16, fontWeight: '500' },
  settingsCircle: { width: 38, height: 38, backgroundColor: '#008E6D', borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  settingsIcon: { width: 18, height: 18, tintColor: '#FFFFFF' },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#008E6D', marginTop: 10, marginBottom: 25 },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: (width * 0.5) - 25, height: 160, marginBottom: 15, borderRadius: 15 },
  cardImage: { flex: 1, padding: 10, justifyContent: 'flex-end' },
  cardImageRadius: { borderRadius: 15 },
  cardTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, marginBottom: 5, lineHeight: 16 },
  logisticalRow: { flexDirection: 'row', alignItems: 'center', opacity: 0.9 },
  logisticalItem: { flexDirection: 'row', alignItems: 'center', marginRight: 10, flex: 1 },
  logIcon: { width: 10, height: 10, marginRight: 4 },
  logText: { color: '#FFFFFF', fontSize: 9 },
});

export default NearbyScreen;