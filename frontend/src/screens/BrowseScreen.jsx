import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
// --- REDUX PIPELINE SYSTEM IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 60) / 3;

const BrowseScreen = ({ navigation }) => {
  const dispatch = useDispatch();

  // 1. Extract variables directly out of global Redux state slice
  const { dynamicCounts, liveMusicEvents, loading } = useSelector((state) => state.events);
  
  // Ephemeral user navigation/view states remain local
  const [visibleCount, setVisibleCount] = useState(5);
  const [loadingMore, setLoadingMore] = useState(false);

  // 2. Reset pagination state visibility window whenever user focuses back on screen
  useFocusEffect(
    useCallback(() => {
      setVisibleCount(5);
    }, [])
  );

  useEffect(() => {
    dispatch(fetchAllEventsPipeline());
  }, [dispatch]);

  const normalize = (str) => str.toLowerCase().replace(/[^a-z]/g, '').trim();

  const handleLoadMore = () => {
    const totalLength = liveMusicEvents?.length || 0;
    if (visibleCount < totalLength) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => prev + 5);
        setLoadingMore(false);
      }, 800); 
    }
  };

  const categoryGrid = [
    { name: 'Live Music', icon: require('../../assets/icons/Music.png'), screen: 'Music'  }, 
    { name: 'DJ Nightlife', icon: require('../../assets/icons/DJ.png'), screen: 'DJ'  }, 
    { name: 'Events', icon: require('../../assets/icons/Confetti.png'), screen: 'Events'  }, 
    { name: 'Food & Drink', icon: require('../../assets/icons/Food.png'), screen: 'FoodDrink'  }, 
    { name: 'Clubs', icon: require('../../assets/icons/Party.png'), screen: 'Club'  }, 
    { name: 'Comedy', icon: require('../../assets/icons/Comedy.png'), screen: 'Comedy'  }, 
  ];

  return (
    <SafeAreaView style={styles.container}>
      {loading && (!liveMusicEvents || liveMusicEvents.length === 0) ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#008E6D" />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation?.goBack()}>
              <Text style={styles.backText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.NextBadge} onPress={() => navigation.navigate('Edit')}>
              <Image source={require('../../assets/icons/Edit-Pencil.png')} style={styles.SettingIcon} />
            </TouchableOpacity>
          </View>

          <Text style={styles.mainTitle}>Browse</Text>
          <Text style={styles.subTitle}>Explore by category</Text>

          {/* Categories Grid Section Layout */}
          <View style={styles.gridContainer}>
            {categoryGrid.map((item, index) => {
              const lookupKey = normalize(item.name);
              let count = dynamicCounts?.[lookupKey] || 0;
              if (lookupKey === 'clubs' && !count) count = dynamicCounts?.['club'] || 0;

              return (
                <TouchableOpacity key={index} style={styles.gridItem} onPress={() => navigation.navigate(item.screen)}>
                  <View style={styles.darkIconWrapper}>
                    <Image source={item.icon} style={styles.gridIconImage} resizeMode="contain" />
                  </View>
                  <Text style={styles.gridText}>{item.name}</Text>
                  <Text style={styles.gridCount}>{count < 10 ? `0${count}` : count}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Subordinated Dynamic Event Feed Lists */}
          <Text style={styles.listSectionHeader}>Live Music</Text>
          
          {(liveMusicEvents || []).slice(0, visibleCount).map((event) => (
            <TouchableOpacity 
              key={event._id || event.id} 
              style={styles.listCard} 
              onPress={() => navigation.navigate('Inside', { eventData: event })}
            >
              <Image 
                source={event.image ? { uri: event.image } : require('../../assets/images/image15.png')} 
                style={styles.listImage} 
              />
              <View style={styles.listContent}>
                <Text style={styles.eventTitleText} numberOfLines={1}>{event.title}</Text>
                <Text style={styles.eventSubText} numberOfLines={1}>{event.location}</Text>
                <Text style={styles.eventSubText}>{event.time || 'Time'}</Text>
              </View>
              <View style={styles.freeBadge}>
                <Text style={styles.freeBadgeText}>
                  {!event.price || event.price === "0" ? "Free Entry" : `£${event.price}`}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

          {/* Pagination Controls Footer module */}
          {liveMusicEvents && visibleCount < liveMusicEvents.length && (
            <View style={styles.loadMoreContainer}>
              {loadingMore ? (
                <ActivityIndicator size="small" color="#008E6D" />
              ) : (
                <TouchableOpacity onPress={handleLoadMore} style={styles.loadMoreButton}>
                  <Text style={styles.loadMoreText}>Load More</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={{ height: 100 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 15, marginTop: 40 },
  backText: { color: '#003D3D', fontSize: 16, fontWeight: 'bold' },
  NextBadge: { width: 42, height: 42, backgroundColor: '#008E6D', borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  SettingIcon: { width: 20, height: 20, tintColor: '#fff' },
  mainTitle: { fontSize: 34, fontWeight: 'bold', color: '#003D3D' },
  subTitle: { fontSize: 16, color: '#003D3D', opacity: 0.9, marginBottom: 30 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridItem: { width: ITEM_WIDTH, alignItems: 'center', marginBottom: 25 },
  darkIconWrapper: { width: 70, height: 70, backgroundColor: '#003D3D', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  gridIconImage: { width: 32, height: 32 },
  gridText: { fontSize: 12, color: '#003D3D', fontWeight: 'bold', textAlign: 'center' },
  gridCount: { fontSize: 11, color: '#003D3D', opacity: 0.7, marginTop: 2 },
  listSectionHeader: { fontSize: 20, fontWeight: 'bold', color: '#003D3D', marginTop: 10, marginBottom: 15 },
  listCard: { flexDirection: 'row', backgroundColor: '#001D1D', borderRadius: 15, padding: 12, marginBottom: 10, alignItems: 'center' },
  listImage: { width: 60, height: 60, borderRadius: 12, marginRight: 10},
  listContent: { flex: 1, marginRight: 10 },
  eventTitleText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginBottom: 4 },
  eventSubText: { color: '#EEE', fontSize: 11, opacity: 0.8 },
  freeBadge: { backgroundColor: '#70C041', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 5, minWidth: 70, alignItems: 'center' },
  freeBadgeText: { color: '#FFF', fontWeight: 'bold', fontSize: 9 },
  loadMoreContainer: { marginVertical: 20, alignItems: 'center', justifyContent: 'center' },
  loadMoreButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 20, backgroundColor: '#008E6D' },
  loadMoreText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
});

export default BrowseScreen;