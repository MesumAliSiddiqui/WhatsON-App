import React, { useState, useEffect, useCallback } from 'react'; 
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  Image, 
  TouchableOpacity, 
  SafeAreaView, 
  Dimensions,
  ImageBackground,
  StatusBar,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice';

const { width } = Dimensions.get('window');

const DiscoverScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  
  // --- REDUX SUBSCRIPTIONS ---
  const { upcomingEvents: allEvents, loading } = useSelector((state) => state.events);

  const [activeFilter, setActiveFilter] = useState('Today');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentLocation, setCurrentLocation] = useState('Select Location');

  // --- RESET LOGIC & FETCH SAVED LOCATION ON FOCUS ---
  useFocusEffect(
    useCallback(() => {
      setSearchQuery('');
      setActiveFilter('Today');
      setVisibleCount(6);
      
      const fetchSavedLocation = async () => {
        try {
          const savedLoc = await AsyncStorage.getItem('user_location');
          if (savedLoc) {
            setCurrentLocation(savedLoc);
          }
        } catch (e) {
          console.error("Failed to load location", e);
        }
      };
      fetchSavedLocation();
    }, [])
  );

  // --- INITIAL DATA PIPELINE POPULATION ---
  useEffect(() => {
    if (allEvents.length === 0) {
      dispatch(fetchAllEventsPipeline());
    }
  }, [dispatch, allEvents.length]);

  // --- PULL TO REFRESH HANDLER ---
  const onRefresh = () => {
    dispatch(fetchAllEventsPipeline());
  };

  // --- GENERAL FILTER LOGIC ---
  const getFilteredEvents = () => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayString = now.toLocaleDateString();

    let data = allEvents;

    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      data = data.filter(event => 
        event.title?.toLowerCase().includes(query) || 
        event.location?.toLowerCase().includes(query)
      );
    }

    if (activeFilter === 'All') return data;

    return data.filter(event => {
      if (activeFilter === 'Today' || activeFilter === 'Tonight') {
        return event.date === todayString;
      }
      if (activeFilter === 'This Week') {
        if (!event.date) return false;
        const [month, day, year] = event.date.split('/').map(Number);
        const eventDate = new Date(year, month - 1, day); 
        const sevenDaysFromNow = new Date(startOfToday);
        sevenDaysFromNow.setDate(startOfToday.getDate() + 7);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= startOfToday && eventDate <= sevenDaysFromNow;
      }
      return true;
    });
  };

  // --- SPECIFIC NEARBY FILTER LOGIC ---
  const getNearbyFilteredEvents = () => {
    const data = getFilteredEvents();
    if (currentLocation === 'Select Location') return data;
    
    return data.filter(event => 
      event.location?.toLowerCase().includes(currentLocation.toLowerCase())
    );
  };

  const filteredData = getFilteredEvents();
  const nearbyData = getNearbyFilteredEvents();

  // --- HAPPENING NOW LOGIC ---
  const happeningNowData = getFilteredEvents().filter(e => {
    const now = new Date();
    const todayString = now.toLocaleDateString();
    
    if (e.date !== todayString) return false;
    if (!e.time) return true;

    const parseTimeToMinutes = (timeStr) => {
        const [time, modifier] = timeStr.trim().split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if (modifier?.toUpperCase() === 'PM' && hours !== 12) hours += 12;
        if (modifier?.toUpperCase() === 'AM' && hours === 12) hours = 0;
        return (hours * 60) + (minutes || 0);
    };

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const timeParts = e.time.split(' - ');
    const start = parseTimeToMinutes(timeParts[0]);
    const end = timeParts[1] ? parseTimeToMinutes(timeParts[1]) : start + 60;

    return currentMinutes >= start && currentMinutes <= end;
  });

  const categories = [
    { id: '1', name: 'Live Music', icon: require('../../assets/icons/Music.png'), screen: 'Music' },
    { id: '2', name: 'DJ Nightlife', icon: require('../../assets/icons/DJ.png'), screen: 'DJ' },
    { id: '3', name: 'Events', icon: require('../../assets/icons/Confetti.png'), screen: 'Events' },
    { id: '4', name: 'Food & drink', icon: require('../../assets/icons/Food.png'), screen: 'FoodDrink' },
    { id: '5', name: 'Clubs', icon: require('../../assets/icons/Party.png'), screen: 'Club' },
    { id: '6', name: 'Comedy', count: 20, icon: require('../../assets/icons/Comedy.png'), screen: 'Comedy' }
  ];

  const handleCategoryPress = (cat) => {
    const filteredEvents = allEvents.filter(event => 
      event.category?.toLowerCase() === cat.name.toLowerCase()
    );
    navigation.navigate(cat.screen, { 
      categoryName: cat.name,
      events: filteredEvents 
    });
  };

  const loadMore = () => {
    if (visibleCount < happeningNowData.length) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => prev + 4);
        setLoadingMore(false);
      }, 1000);
    }
  };

  const renderSectionHeader = (title, iconSource, showSeeMore = true, targetScreen = 'Feature') => (
    <View style={styles.sectionHeader}>
      <View style={styles.headerLeft}>
        {iconSource && <Image source={iconSource} style={styles.headerIcon} />}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {showSeeMore && (
        <TouchableOpacity onPress={() => navigation.navigate(targetScreen)}>
          <Text style={styles.seeMore}>See More</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor="#74C33C" />
        }
      >
        <ImageBackground 
          source={require('../../assets/images/image12.png')} 
          style={styles.headerBackground}
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'rgba(255,255,255,0.1)', '#FFFFFF']}
            style={styles.headerGradient}
          />
          <SafeAreaView>
            <View style={styles.topRow}>
              <View>
                <View style={styles.locationRow}>
                  <Image source={require('../../assets/icons/pin.png')} style={styles.pinIcon} />
                  <Text style={styles.locationValue}>{currentLocation}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.notifBadge} onPress={() => navigation.navigate('Notifications')}>
                <Image source={require('../../assets/icons/Doorbell.png')} style={styles.bellIcon} />
                <View style={styles.activeDot} />
              </TouchableOpacity>
            </View>
            <Text style={styles.mainTitle}>Discover</Text>
            <View style={styles.searchContainer}>
              <TextInput 
                placeholder="Search Event, Venues..." 
                placeholderTextColor="#FFF" 
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  setVisibleCount(6);
                }}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View style={styles.searchIconCircle}>
                <Image source={require('../../assets/icons/Search.png')} style={styles.smallSearchIcon} />
              </View>
            </View>
          </SafeAreaView>
        </ImageBackground>

        <View style={styles.filterWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterBar}>
            {['All', 'Today', 'Tonight', 'This Week'].map((label, index) => {
              const isActive = activeFilter === label;
              return (
                <TouchableOpacity 
                  key={index} 
                  onPress={() => {
                    setActiveFilter(label);
                    setVisibleCount(6);
                  }}
                  style={[styles.filterChip, isActive && styles.activeChip]}
                >
                  <Text style={[styles.filterText, isActive && styles.activeFilterText]}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {renderSectionHeader("Categories", null, false)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((cat) => (
            <TouchableOpacity key={cat.id} style={styles.catItem} onPress={() => handleCategoryPress(cat)}>
              <View style={styles.catIconWrapper}>
                <Image source={cat.icon} style={styles.catIconImage} resizeMode="contain" />
              </View>
              <Text style={styles.catText}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading && allEvents.length === 0 ? (
          <ActivityIndicator size="large" color="#74C33C" style={{ marginTop: 20 }} />
        ) : (
          <>
            {renderSectionHeader("Featured", require('../../assets/icons/star.png'), true, 'Feature')}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
              {filteredData.length > 0 ? filteredData.slice(0, 5).map((event) => (
                <TouchableOpacity key={event._id} style={styles.featuredCard} onPress={() => navigation.navigate('Inside', { eventData: event })}>
                  <ImageBackground 
                    source={event.image ? { uri: event.image } : require('../../assets/images/image13.png')} 
                    style={styles.cardHero} 
                    imageStyle={{ borderRadius: 20 }}
                  >
                    <View style={styles.badgeRow}>
                      <View style={styles.cardBadgeGreen}><Text style={styles.badgeText}>{event.category || 'Live Music'}</Text></View>
                      {(!event.price || event.price === '0') && <View style={styles.cardBadgeOrange}><Text style={styles.badgeText}>🎫 Free Entry</Text></View>}
                    </View>
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.overlayGradient}>
                      <Text style={styles.overlayTitle}>{event.title}</Text>
                      <Text style={styles.overlaySub}>📍 {event.location}  •  {event.time}</Text>
                    </LinearGradient>
                  </ImageBackground>
                </TouchableOpacity>
              )) : (
                <Text style={{marginLeft: 20, color: '#666', paddingVertical: 20}}>No results found.</Text>
              )}
            </ScrollView>

            {/* --- NEARBY EVENTS SECTION (LOCATION FILTERED) --- */}
            {renderSectionHeader("Nearby Events", require('../../assets/icons/location.png'), true, 'NearBy')}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredScroll}>
              {nearbyData.length > 0 ? nearbyData.map((event) => (
                 <TouchableOpacity key={event._id} style={styles.featuredCard} onPress={() => navigation.navigate('Inside', { eventData: event })}>
                 <ImageBackground 
                   source={event.image ? { uri: event.image } : require('../../assets/images/image15.png')} 
                   style={styles.cardHero} 
                   imageStyle={{ borderRadius: 20 }}
                 >
                   <View style={styles.badgeRow}>
                     <View style={styles.cardBadgeGreen}><Text style={styles.badgeText}>{event.category || 'Clubs'}</Text></View>
                   </View>
                   <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.overlayGradient}>
                     <Text style={styles.overlayTitle}>{event.title}</Text>
                     <Text style={styles.overlaySub}>📍 {event.location} • {event.time}</Text>
                   </LinearGradient>
                 </ImageBackground>
                </TouchableOpacity>
              )) : (
                <Text style={{marginLeft: 20, color: '#666', paddingVertical: 20}}>No events in {currentLocation}.</Text>
              )}
            </ScrollView>

            {renderSectionHeader("Happening Now", require('../../assets/icons/time.png'), false)}
            <View style={styles.nowList}>
              {happeningNowData.length > 0 ? (
                <>
                  {happeningNowData.slice(0, visibleCount).map((item) => (
                    <TouchableOpacity key={item._id} style={styles.nowItem} onPress={() => navigation.navigate('Inside', { eventData: item })}>
                      <Image source={item.image ? { uri: item.image } : require('../../assets/images/image15.png')} style={styles.nowThumb} />
                      <View style={styles.nowContent}>
                        <Text style={styles.nowTitle}>{item.title}</Text>
                        <Text style={styles.nowSub}>{item.location} • {item.category}</Text>
                        {(!item.price || item.price === '0') && <Text style={styles.freeBadge}>🎫 Free Entry</Text>}
                      </View>
                      <Text style={styles.nowPrice}>{(!item.price || item.price === '0') ? 'Free' : `£${item.price}`}</Text>
                    </TouchableOpacity>
                  ))}
                  
                  {visibleCount < happeningNowData.length && (
                    <View style={styles.loadMoreContainer}>
                      {loadingMore ? (
                        <ActivityIndicator size="small" color="#008E6D" />
                      ) : (
                        <TouchableOpacity style={styles.loadMoreButton} onPress={loadMore}>
                          <Text style={styles.loadMoreText}>Load More</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </>
              ) : (
                <Text style={{textAlign: 'center', color: '#666', marginTop: 10}}>No events happening at this time.</Text>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  headerBackground: { width: width, height: 300, paddingHorizontal: 20, justifyContent: 'center', paddingBottom: 25, overflow: 'hidden' },
  headerGradient: { ...StyleSheet.absoluteFillObject },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40 },
  locationRow: { flexDirection: 'row', alignItems: 'center' },
  pinIcon: { width: 12, height: 12, marginRight: 4 },
  locationValue: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  notifBadge: { width: 40, height: 40, backgroundColor: '#74C33C', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bellIcon: { width: 20, height: 20 },
  activeDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, backgroundColor: '#FFF', borderRadius: 4, borderWidth: 2, borderColor: '#70C041' },
  mainTitle: { fontSize: 32, fontWeight: 'bold', color: '#FFF', marginVertical: 15 },
  searchContainer: { flexDirection: 'row', backgroundColor: '#008E6D', borderRadius: 25, height: 50, alignItems: 'center', paddingHorizontal: 15 },
  searchInput: { flex: 1, color: '#FFF' },
  searchIconCircle: { width: 34, height: 34, backgroundColor: '#FFF', borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
  smallSearchIcon: { width: 18, height: 18, tintColor: '#008E6D' },
  filterWrapper: { marginVertical: 0 },
  filterBar: { paddingLeft: 15, paddingRight: 0, gap: 0 },
  filterChip: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 25, borderWidth: 1, borderColor: '#CCC', marginRight: 12, minWidth: 70, alignItems: 'center' },
  activeChip: { backgroundColor: '#74C33C', borderColor: '#74C33C' },
  filterText: { color: '#333', fontWeight: 'bold', fontSize: 13 },
  activeFilterText: { color: '#FFF' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 20, marginBottom: 15 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { width: 20, height: 20, marginRight: 8 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#001D1D' },
  seeMore: { fontSize: 12, color: '#666' },
  catScroll: { paddingLeft: 20 },
  catItem: { alignItems: 'center', marginRight: 0, width: 75 },
  catIconWrapper: { width: 65, height: 65, backgroundColor: '#003D3D', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  catIconImage: { width: 30, height: 30 },
  catText: { fontSize: 11, color: '#333', textAlign: 'center' },
  featuredScroll: { paddingLeft: 10 },
  featuredCard: { width: (width * 0.5) - 25, height: (width * 0.5) * 0.65, marginRight: 9 },
  cardHero: { width: '100%', height: '100%', justifyContent: 'space-between' },
  badgeRow: { flexDirection: 'row', padding: 10 },
  cardBadgeGreen: { backgroundColor: '#70C041', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, marginRight: 5 },
  cardBadgeOrange: { backgroundColor: '#FF8C00', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#FFF', fontSize: 8, fontWeight: 'bold' },
  overlayGradient: { padding: 15, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  overlayTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  overlaySub: { color: '#EEE', fontSize: 9, marginTop: 4 },
  nowList: { paddingHorizontal: 20 },
  nowItem: { flexDirection: 'row', backgroundColor: '#003D3D', padding: 12, borderRadius: 15, marginBottom: 10, alignItems: 'center' },
  nowThumb: { width: 60, height: 60, borderRadius: 12 },
  nowContent: { flex: 1, marginLeft: 15 },
  nowTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  nowSub: { color: '#CCC', fontSize: 11 },
  freeBadge: { color: '#FF8C00', fontSize: 10, fontWeight: 'bold', marginTop: 4 },
  nowPrice: { color: '#FFF', fontWeight: 'bold' },
  loadMoreContainer: { paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { backgroundColor: '#74C33C', paddingHorizontal: 23, paddingVertical: 12, borderRadius: 25 },
  loadMoreText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 }
});

export default DiscoverScreen;