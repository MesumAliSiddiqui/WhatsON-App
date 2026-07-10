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
// --- REDUX REDIRECT IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice.jsx';

const { width } = Dimensions.get('window');

const LiveMusicScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();

  // 1. Listen to state changes from central store pipeline
  const { upcomingEvents, loading } = useSelector((state) => state.events);

  const passedEvents = route.params?.events || [];
  const passedEventsLength = passedEvents.length;
  const [events, setEvents] = useState([]);

  // Normalized helper logic safely handling spaces and edge cases
  const normalize = (str) => str.toLowerCase().replace(/[^a-z]/g, '').trim();

  // 2. Local filter function matching against 'livemusic' context
  const processEvents = (data) => {
    if (!Array.isArray(data)) return [];
    return data.filter(item => {
      if (!item.category) return false;
      return normalize(item.category) === 'livemusic';
    });
  };

  // 3. Dispatch global data sync if store contents are dry
  useEffect(() => {
    if (passedEventsLength === 0 && upcomingEvents.length === 0) {
      dispatch(fetchAllEventsPipeline());
    }
  }, [dispatch, passedEventsLength, upcomingEvents.length]);

  // 4. Map active dependencies down to UI feed state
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
          colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.4)', '#FFFFFF']}
          style={styles.whiteFadeGradient}
        />

        <SafeAreaView>
          <View style={styles.headerControls}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButtonCircle}>
              <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerPageTitle}>Live Music</Text>
            <View style={{ width: 40 }} /> 
          </View>
        </SafeAreaView>
      </ImageBackground>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Live Music For You</Text>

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
                      colors={['transparent', 'rgba(0,0,0,0.75)']}
                      style={styles.cardGradient}
                    />
                    
                    <View style={styles.badgeWrapper}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.badgeText}>{event.category || 'Live Music'}</Text>
                      </View>
                    </View>

                    <View style={styles.cardTextLayer}>
                      <Text style={styles.cardTitle} numberOfLines={2}>{event.title}</Text>
                      
                      {/* Flex layout block adjusting elements correctly to grid limits */}
                      <View style={styles.logisticalRow}>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/pin.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>{event.location}</Text>
                        </View>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/time.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>{event.time || 'Time'}</Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.noEventsContainer}>
                <Text style={styles.noEventsText}>No upcoming Live Music events found.</Text>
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
  headerBackground: { 
    width: width, 
    height: 300, 
    justify: 'flex-start',
    overflow: 'hidden'
  },
  whiteFadeGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerControls: { 
    flexDirection: 'row', 
    justify: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 15,
    marginTop: 10
  },
  backButtonCircle: { 
    width: 40, 
    height: 40, 
    justify: 'center', 
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)', 
    borderRadius: 20
  },
  backIcon: { 
    width: 20, 
    height: 20,
    tintColor: '#fff' 
  },
  headerPageTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#fff', 
    textAlign: 'center',
    marginTop: 100
  },
  mainTitle: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#001D1D', 
    marginTop: 0, 
    marginBottom: 20 
  },
  eventGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justify: 'space-between' 
  },
  gridCard: { 
    width: (width * 0.5) - 27, 
    height: (width * 0.5) * 0.9, 
    marginBottom: 20, 
  },
  cardImage: { 
    flex: 1, 
    padding: 10, 
    justify: 'space-between' 
  },
  cardImageRadius: { 
    borderRadius: 15 
  },
  cardGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 15
  },
  badgeWrapper: { 
    flexDirection: 'row', 
    alignSelf: 'flex-start' 
  },
  categoryBadge: { 
    backgroundColor: '#74C33C', 
    paddingHorizontal: 8, 
    paddingVertical: 3, 
    borderRadius: 8 
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
  cardTextLayer: { 
    justify: 'flex-end', 
    marginBottom: 2 
  },
  cardTitle: { 
    color: '#FFFFFF', 
    fontWeight: 'bold', 
    fontSize: 13, 
    marginBottom: 6,
    lineHeight: 16 
  },
  logisticalRow: { 
    flexDirection: 'column', 
    gap: 4 
  },
  logisticalItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    flex: 1
  },
  logIcon: { width: 10, height: 10, marginRight: 4, tintColor: '#fff' }, 
  logText: { color: '#FFFFFF', fontSize: 9, flex: 1 },
  noEventsContainer: { width: '100%', alignItems: 'center', marginTop: 40 },
  noEventsText: { color: '#666', fontSize: 14 }
});

export default LiveMusicScreen;