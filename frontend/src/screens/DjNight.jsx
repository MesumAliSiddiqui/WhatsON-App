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
import LinearGradient from 'react-native-linear-gradient';
// --- REDUX IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
// Explicitly providing the .jsx extension fixes Metro bundler lookup failures
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice.jsx';

const { width } = Dimensions.get('window');

const DjNightScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  
  // Select data using your master slice initialState keys
  const { upcomingEvents, loading } = useSelector((state) => state.events);

  const passedEvents = route.params?.events || [];
  const passedEventsLength = passedEvents.length;
  
  const [events, setEvents] = useState([]);

  // Helper to isolate DJ Nightlife events
  const processEvents = (data) => {
    if (!Array.isArray(data)) return [];
    return data.filter(item => item.category?.toLowerCase().trim() === 'dj nightlife');
  };

  // Dispatch pipeline if we have no data and nothing was passed down via params
  useEffect(() => {
    if (passedEventsLength === 0 && upcomingEvents.length === 0) {
      dispatch(fetchAllEventsPipeline());
    }
  }, [dispatch, passedEventsLength, upcomingEvents.length]);

  // Map source data to display view state
  useEffect(() => {
    if (passedEventsLength > 0) {
      setEvents(processEvents(passedEvents));
    } else {
      setEvents(processEvents(upcomingEvents));
    }
  }, [passedEvents, upcomingEvents, passedEventsLength]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      <ImageBackground 
        source={require('../../assets/images/image12.png')} 
        style={styles.headerBackground}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'transparent', '#FFFFFF']}
          style={styles.whiteFadeGradient}
        />

        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.headerControls}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButtonCircle}>
              <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ width: 40 }} /> 
          </View>
          <Text style={styles.headerPageTitle}>DJ Nightlife</Text>
        </SafeAreaView>
      </ImageBackground>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>DJ Nightlife For You</Text>

        {loading && events.length === 0 ? (
          <ActivityIndicator size="large" color="#74C33C" style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.eventGrid}>
            {events.length > 0 ? (
              events.map((event) => (
                <TouchableOpacity 
                  key={event._id || event.id} 
                  style={styles.gridCard}
                  onPress={() => navigation?.navigate('Inside', { eventData: event })}
                >
                  <ImageBackground 
                    source={event.image ? { uri: event.image } : require('../../assets/images/image25.png')} 
                    style={styles.cardImage} 
                    imageStyle={styles.cardImageRadius}
                  >
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.85)']}
                      style={styles.cardGradient}
                    />
                    
                    <View style={styles.badgeWrapper}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.badgeText}>{event.category || 'DJ Nightlife'}</Text>
                      </View>
                    </View>

                    <View style={styles.cardTextLayer}>
                      <Text style={styles.cardTitle} numberOfLines={2}>{event.title}</Text>
                      
                      <View style={styles.logisticalRow}>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/pin.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>{event.location}</Text>
                        </View>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/time.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>{event.time}</Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.noEventsContainer}>
                <Text style={styles.noEventsText}>No upcoming DJ Night events found.</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 50 },
  headerBackground: { width: width, height: 260, overflow: 'hidden' },
  whiteFadeGradient: { ...StyleSheet.absoluteFillObject },
  headerControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 15 },
  backButtonCircle: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20 },
  backIcon: { width: 18, height: 18, tintColor: '#fff' },
  headerPageTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'left', paddingHorizontal: 20, marginTop: 35, textShadowColor: 'rgba(0, 0, 0, 0.4)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 4 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', color: '#001D1D', marginTop: 15, marginBottom: 20 },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: (width * 0.5) - 27, height: (width * 0.5) * 1.1, marginBottom: 20 },
  cardImage: { flex: 1, padding: 12, justifyContent: 'space-between' },
  cardImageRadius: { borderRadius: 15 },
  cardGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 15 },
  badgeWrapper: { flexDirection: 'row', alignSelf: 'flex-start' },
  categoryBadge: { backgroundColor: '#74C33C', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
  cardTextLayer: { justifyContent: 'flex-end', marginBottom: 2 },
  cardTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, marginBottom: 6, lineHeight: 16 },
  logisticalRow: { flexDirection: 'column', gap: 4 },
  logisticalItem: { flexDirection: 'row', alignItems: 'center' },
  logIcon: { width: 10, height: 10, marginRight: 4, tintColor: '#fff' }, 
  logText: { color: '#FFFFFF', fontSize: 9, flex: 1 },
  noEventsContainer: { width: '100%', alignItems: 'center', marginTop: 40 },
  noEventsText: { color: '#666', fontSize: 14 }
});

export default DjNightScreen;