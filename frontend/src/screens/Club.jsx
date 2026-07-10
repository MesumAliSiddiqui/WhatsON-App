import React, { useMemo } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  SafeAreaView, StatusBar, Dimensions, ImageBackground, ActivityIndicator
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSelector } from 'react-redux';

const { width } = Dimensions.get('window');

const ClubScreen = ({ navigation, route }) => {
  // 1. Fallback option if events are directly piped through routing parameters
  const passedEvents = route.params?.events || [];
  
  // 2. Consume upcoming live events directly from the global Redux Store state pipeline
  const { upcomingEvents, loading } = useSelector((state) => state.events);

  // 3. Compute active club event listings via structural memoized matching engines
  const filteredClubEvents = useMemo(() => {
    const dataPool = passedEvents.length > 0 ? passedEvents : upcomingEvents;
    
    return dataPool.filter(item => {
      // Category containment match checking
      const isClub = item.category?.toLowerCase().trim().includes('club');
      if (!isClub) return false;

      // Extra date normalization guard matching if dynamic calculation is needed for passed parameters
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
      <ImageBackground source={require('../../assets/images/image12.png')} style={styles.headerBackground}>
        <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.4)', '#FFFFFF']} style={styles.whiteFadeGradient} />
        <SafeAreaView>
          <View style={styles.headerControls}>
            <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButtonCircle}>
              <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerPageTitle}>Clubs</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </ImageBackground>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Clubs For You</Text>
        
        {loading && passedEvents.length === 0 ? (
          <ActivityIndicator size="large" color="#74C33C" />
        ) : (
          <View style={styles.eventGrid}>
            {filteredClubEvents.length > 0 ? filteredClubEvents.map((event) => (
              <TouchableOpacity 
                key={event._id} 
                style={styles.gridCard} 
                onPress={() => navigation.navigate('Inside', { eventData: event })}
              >
                <ImageBackground 
                  source={event.image ? { uri: event.image } : require('../../assets/images/Fest.jpg')} 
                  style={styles.cardImage} 
                  imageStyle={styles.cardImageRadius}
                >
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.cardGradient} />
                  <View style={styles.categoryBadge}>
                    <Text style={styles.badgeText}>{event.category || 'Club'}</Text>
                  </View>
                  <View style={styles.cardTextLayer}>
                    <Text style={styles.cardTitle}>{event.title}</Text>
                    <Text style={styles.logText}>{event.location} • {event.time}</Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>
            )) : (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>No upcoming club events found.</Text>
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 60 },
  headerBackground: { width: width, height: 300 },
  whiteFadeGradient: { ...StyleSheet.absoluteFillObject },
  headerControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingHorizontal: 10 },
  backButtonCircle: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 20 },
  backIcon: { width: 20, height: 20, tintColor: '#fff' },
  headerPageTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginTop: 100 },
  mainTitle: { fontSize: 22, fontWeight: 'bold', color: '#001D1D', marginTop: 10, marginBottom: 20 },
  eventGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: (width * 0.5) - 27, height: 160, marginBottom: 20 },
  cardImage: { flex: 1, padding: 10, justifyContent: 'space-between' },
  cardImageRadius: { borderRadius: 15 },
  cardGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 15 },
  categoryBadge: { backgroundColor: '#74C33C', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: 'bold' },
  cardTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  logText: { color: '#FFFFFF', fontSize: 9 },
  emptyStateContainer: { width: '100%', marginTop: 40, alignItems: 'center' },
  emptyStateText: { color: '#CBCBCB' }
});

export default ClubScreen;