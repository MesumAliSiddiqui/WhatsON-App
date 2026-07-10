import React, { useMemo } from 'react';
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
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

const ComedyScreen = ({ navigation, route }) => {
  // 1. Fallback option if events are passed via navigation route parameters
  const passedEvents = route.params?.events || [];
  
  // 2. Consume pre-sorted upcoming events from global state
  const { upcomingEvents, loading } = useSelector((state) => state.events);

  // 3. Memoize the comedy filter logic
  const filteredComedyEvents = useMemo(() => {
    const dataPool = passedEvents.length > 0 ? passedEvents : upcomingEvents;
    
    return dataPool.filter(item => {
      // Filter by Category
      const isComedy = item.category?.toLowerCase().trim().includes('comedy');
      if (!isComedy) return false;

      // Filter by Date (only runs fallback if passedEvents has un-normalized dates)
      if (passedEvents.length > 0 && item.date) {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const [month, day, year] = item.date.split('/').map(Number);
        const eventDate = new Date(year, month - 1, day);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= startOfToday;
      }

      return true;
    });
  }, [passedEvents, upcomingEvents]);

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
            <Text style={styles.headerPageTitle}>Comedy</Text>
            <View style={{ width: 40 }} /> 
          </View>
        </SafeAreaView>
      </ImageBackground>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Comedy Show for You</Text>

        {loading && passedEvents.length === 0 ? (
          <ActivityIndicator size="large" color="#74C33C" style={{ marginTop: 50 }} />
        ) : (
          <View style={styles.eventGrid}>
            {filteredComedyEvents.length > 0 ? (
              filteredComedyEvents.map((event) => (
                <TouchableOpacity 
                  key={event._id?.$oid || event._id || event.id} 
                  style={styles.gridCard}
                  onPress={() => navigation?.navigate('Inside', { eventData: event })}
                >
                  <ImageBackground 
                    source={event.image ? { uri: event.image } : require('../../assets/images/image27.png')} 
                    style={styles.cardImage} 
                    imageStyle={styles.cardImageRadius}
                  >
                    <LinearGradient
                      colors={['transparent', 'rgba(0,0,0,0.7)']}
                      style={styles.cardGradient}
                    />
                    
                    <View style={styles.badgeWrapper}>
                      <View style={styles.categoryBadge}>
                        <Text style={styles.badgeText}>{event.category || 'Comedy'}</Text>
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
                          <Text style={styles.logText}>{event.time}</Text>
                        </View>
                      </View>
                    </View>
                  </ImageBackground>
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.emptyStateContainer}>
                <Image source={require('../../assets/icons/time-and-date.png')} style={styles.calendarIcon} />
                <Text style={styles.emptyStateText}>No upcoming comedy events found.</Text>
              </View>
            )}
          </View>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  headerBackground: { width: width, height: 300, justifyContent: 'flex-start', overflow: 'hidden' },
  whiteFadeGradient: { ...StyleSheet.absoluteFillObject },
  headerControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  backButtonCircle: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 20 },
  backIcon: { width: 20, height: 20, tintColor: '#fff' },
  headerPageTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginTop: 100 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', color: '#001D1D', marginTop: 0, marginBottom: 20 },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: (width * 0.5) - 25, height: (width * 0.5) * 0.8, marginBottom: 20 },
  cardImage: { flex: 1, padding: 10, justifyContent: 'space-between' },
  cardImageRadius: { borderRadius: 15 },
  cardGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 15 },
  badgeWrapper: { flexDirection: 'row', alignSelf: 'flex-start' },
  categoryBadge: { backgroundColor: '#74C33C', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
  cardTextLayer: { justifyContent: 'flex-end', marginBottom: 2 },
  cardTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, marginBottom: 5, lineHeight: 16 },
  logisticalRow: { flexDirection: 'row', alignItems: 'center' },
  logisticalItem: { flexDirection: 'row', alignItems: 'center', marginRight: 10, flex: 1 },
  logIcon: { width: 10, height: 10, marginRight: 4, tintColor: '#fff' }, 
  logText: { color: '#FFFFFF', fontSize: 9 },
  emptyStateContainer: { width: '100%', marginTop: 60, alignItems: 'center', justifyContent: 'center' },
  calendarIcon: { width: 150, height: 150, marginBottom: 20, tintColor: '#CBCBCB' },
  emptyStateText: { fontSize: 14, color: '#CBCBCB', textAlign: 'center' },
});

export default ComedyScreen;