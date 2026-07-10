import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, TextInput, SafeAreaView, ScrollView, 
  TouchableOpacity, Image, Dimensions, StatusBar, ActivityIndicator, Platform
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // 1. Import AsyncStorage

const { width } = Dimensions.get('window');

const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [recommendations, setRecommendations] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]); 
  
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePrice, setActivePrice] = useState('All');

  const [visibleCount, setVisibleCount] = useState(4);
  const [loadingMore, setLoadingMore] = useState(false);

  const priceFilters = ['All', 'Free', 'Paid'];

  // 2. Load History from Storage on Component Mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const savedHistory = await AsyncStorage.getItem('searchHistory');
        if (savedHistory) {
          setSearchHistory(JSON.parse(savedHistory));
        }
      } catch (e) {
        console.error("Failed to load history", e);
      }
    };
    loadHistory();
  }, []);

  // --- RESET LOGIC ON FOCUS ---
  useFocusEffect(
    useCallback(() => {
      setSearchQuery('');
      setResults([]);
      setActiveCategory('All');
      setActivePrice('All');
      setVisibleCount(4); 
      fetchRecommendations();
    }, [])
  );

  useEffect(() => {
    fetchRecommendations();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim().length > 0) {
        setVisibleCount(4); 
        fetchSearchResults();
      } else {
        setResults([]); 
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSearchSubmit = async () => { // 3. Marked as async
    if (searchQuery.trim().length > 0) {
      await saveToHistory(searchQuery.trim()); // Wait for save
      fetchRecommendations(); 
    }
  };

  // 4. Updated to persist data
  const saveToHistory = async (query) => {
    const filtered = searchHistory.filter(item => item.toLowerCase() !== query.toLowerCase());
    const newHistory = [query, ...filtered].slice(0, 5);
    
    setSearchHistory(newHistory);
    try {
      await AsyncStorage.setItem('searchHistory', JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save history", e);
    }
  };

  // 5. Updated to clear data from storage
  const clearHistory = async () => {
    setSearchHistory([]);
    try {
      await AsyncStorage.removeItem('searchHistory');
    } catch (e) {
      console.error("Failed to clear history", e);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const response = await fetch(`http://192.168.100.228:3000/api/events/recommendations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: searchHistory, preferences: [] }) 
      });
      const json = await response.json();
      if (json.status === 'Success') {
        setRecommendations(json.data);
      }
    } catch (error) {
      console.error("Recommendations Fetch Error:", error);
    }
  };

  const fetchSearchResults = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://192.168.100.228:3000/api/events/search-all?query=${searchQuery}`);
      const json = await response.json();
      if (json.status === 'Success') {
        setResults(json.data);
      }
    } catch (error) {
      console.error("Search Fetch Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    if (visibleCount < filteredResults.length) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => prev + 4);
        setLoadingMore(false);
      }, 1000);
    }
  };

  const dataToDisplay = searchQuery.length > 0 ? results : recommendations;

  const filteredResults = dataToDisplay.filter(item => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let dateMatch = false;
    if (item.date) {
      const [month, day, year] = item.date.split('/').map(Number);
      const eventDate = new Date(year, month - 1, day);
      eventDate.setHours(0, 0, 0, 0);
      dateMatch = eventDate >= startOfToday;
    }

    const categoryMatch = activeCategory === 'All' || item.category === activeCategory;
    
    let priceMatch = true;
    if (activePrice === 'Free') {
      priceMatch = item.price === 'Free' || item.price === '0' || !item.price;
    } else if (activePrice === 'Paid') {
      priceMatch = item.price && item.price !== 'Free' && item.price !== '0';
    }

    return dateMatch && categoryMatch && priceMatch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <View style={styles.stickyHeader}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation?.goBack()}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.pageTitle}>Search</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.searchBarWrapper}>
          <Image source={require('../../assets/icons/Search.png')} style={styles.searchIcon} />
          <TextInput 
            style={styles.input} 
            placeholder="Search events, venues..." 
            placeholderTextColor="rgba(255,255,255,0.6)"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            autoFocus={true}
          />
          {loading && <ActivityIndicator color="#FFFFFF" size="small" />}
        </View>

        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {priceFilters.map((p) => (
              <TouchableOpacity 
                key={p} 
                style={[styles.filterChip, activePrice === p && styles.activeChip]}
                onPress={() => setActivePrice(p)}
              >
                <Text style={[styles.chipText, activePrice === p && styles.activeChipText]}>{p}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
      >
        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#012D2E" />
            <Text style={styles.loaderText}>Finding events...</Text>
          </View>
        )}

        {!loading && searchQuery.length === 0 && searchHistory.length > 0 && (
          <View style={styles.historyContainer}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Recent Searches</Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.historyList}>
              {searchHistory.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.historyItem}
                  onPress={() => setSearchQuery(item)}
                >
                  <Image source={require('../../assets/icons/Search.png')} style={styles.historyIcon} />
                  <Text style={styles.historyItemText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ... (Rest of your component remains the same) */}
        {!loading && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {searchQuery ? 'Search Results' : 'Recommended for you'}
              </Text>
              <Text style={styles.resultsText}>{filteredResults.length} found</Text>
            </View>

            {filteredResults.length === 0 && searchQuery.length > 0 && (
              <View style={styles.emptyState}>
                <Image source={require('../../assets/icons/Search.png')} style={styles.emptyIcon} />
                <Text style={styles.noResultText}>No events found</Text>
                <Text style={styles.emptySubText}>Try adjusting your filters or search terms.</Text>
              </View>
            )}

            {filteredResults.slice(0, visibleCount).map((item) => (
              <TouchableOpacity 
                key={item._id} 
                style={styles.eventListCard} 
                onPress={() => navigation.navigate('Inside', { eventData: item })}
              >
                <Image 
                  source={item.image ? { uri: item.image } : require('../../assets/images/image15.png')} 
                  style={styles.eventImage} 
                />
                <View style={styles.eventDetailsRight}>
                  <View style={styles.eventText}>
                    <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.eventSub}>{item.location || item.category}</Text>
                    <Text style={styles.eventTime}>{item.date} • {item.time}</Text>
                  </View>
                  <View style={styles.eventPriceContainer}>
                    {(item.price === 'Free' || item.price === '0' || !item.price) ? (
                      <View style={styles.freeBadgeContainer}>
                        <Image source={require('../../assets/icons/Ticket.png')} style={styles.ticketIcon} />
                        <Text style={styles.freeBadgeText}>Free</Text>
                      </View>
                    ) : (
                      <Text style={styles.priceText}>£{item.price}</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            ))}

            {visibleCount < filteredResults.length && (
              <View style={styles.loadMoreContainer}>
                {loadingMore ? (
                  <ActivityIndicator size="small" color="#012D2E" />
                ) : (
                  <TouchableOpacity onPress={handleLoadMore} style={styles.loadMoreButton}>
                    <Text style={styles.loadMoreText}>Load More</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF'},
  stickyHeader: { 
    position: 'absolute', top: 0, left: 0, right: 0, 
    zIndex: 10, backgroundColor: '#FFFFFF', paddingBottom: 10, 
    paddingTop: Platform.OS === 'android' ? 40 : 0,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5'
  },
  headerRow: { 
    flexDirection: 'row', justifyContent: 'space-between', 
    alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10
  },
  backText: { color: '#012D2E', fontSize: 16, fontWeight: 'bold' },
  pageTitle: { fontSize: 20, fontWeight: 'bold', color: '#012D2E' },
  searchBarWrapper: { 
    flexDirection: 'row', backgroundColor: '#012D2E', 
    borderRadius: 25, alignItems: 'center', paddingHorizontal: 20, 
    height: 55, marginHorizontal: 20
  },
  searchIcon: { width: 18, height: 18, tintColor: '#ffffff' },
  input: { flex: 1, height: 50, color: '#FFFFFF', fontSize: 16, marginLeft: 10 },
  filterSection: { marginTop: 15 },
  filterScroll: { paddingHorizontal: 20 },
  filterChip: { 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 20, 
    backgroundColor: '#F0F0F0', 
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  activeChip: { backgroundColor: '#012D2E', borderColor: '#012D2E' },
  chipText: { color: '#666', fontSize: 13, fontWeight: '500' },
  activeChipText: { color: '#FFFFFF' },
  content: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 220, paddingBottom: 100 },
  sectionHeader: { 
    flexDirection: 'row', justifyContent: 'space-between', 
    alignItems: 'baseline', marginBottom: 15 
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#001D1D' },
  resultsText: { fontSize: 12, color: '#333333' },
  loaderContainer: { marginTop: 80, alignItems: 'center', justifyContent: 'center' },
  loaderText: { marginTop: 10, color: '#012D2E', fontSize: 14, fontWeight: '500' },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { width: 50, height: 50, tintColor: '#CCC', marginBottom: 15 },
  noResultText: { fontSize: 18, fontWeight: 'bold', color: '#012D2E' },
  emptySubText: { fontSize: 14, color: '#666', marginTop: 5 },
  historyContainer: { marginTop: 10 },
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  historyTitle: { fontSize: 16, fontWeight: 'bold', color: '#012D2E' },
  clearText: { color: '#FF4444', fontSize: 14 },
  historyItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  historyIcon: { width: 14, height: 14, tintColor: '#999', marginRight: 15 },
  historyItemText: { fontSize: 15, color: '#444' },
  eventListCard: { 
    flexDirection: 'row', backgroundColor: '#012D2E', 
    borderRadius: 15, padding: 12, marginBottom: 10, alignItems: 'center' 
  },
  eventImage: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#333' },
  eventDetailsRight: { 
    flex: 1, flexDirection: 'row', marginLeft: 15, 
    justifyContent: 'space-between', alignItems: 'center' 
  },
  eventText: { flex: 1 },
  eventTitle: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  eventSub: { color: '#FFFFFF', fontSize: 12, opacity: 0.8, marginTop: 1 },
  eventTime: { color: '#FFFFFF', fontSize: 12, opacity: 0.8 },
  eventPriceContainer: { marginLeft: 10 },
  priceText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  freeBadgeContainer: { 
    flexDirection: 'row', backgroundColor: '#FFFFFF', 
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 5, alignItems: 'center' 
  },
  ticketIcon: { width: 14, height: 14, marginRight: 6 },
  freeBadgeText: { color: '#001D1D', fontWeight: 'bold', fontSize: 10 },
  loadMoreContainer: { marginVertical: 20, alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#008E6D' },
  loadMoreText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});

export default SearchScreen;