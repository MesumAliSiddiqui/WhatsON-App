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
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice.jsx';

const { width } = Dimensions.get('window');

const FeaturedScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  // 1. Pull processed global events directly from the store pipeline
  const { upcomingEvents, loading } = useSelector((state) => state.events);
  const [featuredEvents, setFeaturedEvents] = useState([]);

  // 2. Dispatch master pipeline if store array is completely empty on screen mount
  useEffect(() => {
    if (upcomingEvents.length === 0) {
      dispatch(fetchAllEventsPipeline());
    }
  }, [dispatch, upcomingEvents.length]);

  // 3. Keep local render state synced up with Redux pipeline data
  useEffect(() => {
    setFeaturedEvents(upcomingEvents);
  }, [upcomingEvents]);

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
            <Image source={require('../../assets/icons/Doorbell.png')} style={styles.settingsIcon} />
          </TouchableOpacity>
        </View>

        <Text style={styles.mainTitle}>Featured</Text>

        {loading && featuredEvents.length === 0 ? (
          <ActivityIndicator size="large" color="#008E6D" style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.eventGrid}>
            {featuredEvents.length > 0 ? (
              featuredEvents.map((event) => (
                <TouchableOpacity 
                  key={event._id || event.id}
                  style={styles.gridCard} 
                  onPress={() => navigation?.navigate('Inside', { eventData: event })}
                >
                  <ImageBackground 
                    source={event.image ? { uri: event.image } : require('../../assets/images/image13.png')} 
                    style={styles.cardImage} 
                    imageStyle={styles.cardImageRadius}
                  >
                    {/* Added text safety gradient overlay */}
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.75)']}
                      style={styles.cardGradient}
                    />

                    <View style={styles.cardTextLayer}>
                      <Text style={styles.cardTitle} numberOfLines={1}>{event.title || 'Untitled Event'}</Text>
                      
                      {/* Logistical Column preventing text overlap on smaller devices */}
                      <View style={styles.logisticalRow}>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/pin.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1} ellipsizeMode="tail">
                            {event.location || 'Location'}
                          </Text>
                        </View>
                        <View style={styles.logisticalItem}>
                          <Image source={require('../../assets/icons/time.png')} style={styles.logIcon} />
                          <Text style={styles.logText} numberOfLines={1}>
                            {event.time || 'Time'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))
            ) : (
              <Text style={styles.noEventsText}>
                No upcoming featured events found.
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
  cardGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 15 },
  cardTextLayer: { marginBottom: 2, zIndex: 1 },
  cardTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, marginBottom: 5, lineHeight: 16 },
  logisticalRow: { flexDirection: 'column', gap: 4, opacity: 0.9 },
  logisticalItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  logIcon: { width: 10, height: 10, marginRight: 4, tintColor: '#fff' },
  logText: { color: '#FFFFFF', fontSize: 9, flex: 1 },
  noEventsText: { color: '#666', textAlign: 'center', width: '100%', marginTop: 50, fontSize: 14 }
});

export default FeaturedScreen;