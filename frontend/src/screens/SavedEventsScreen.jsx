import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, SafeAreaView, StatusBar, ActivityIndicator 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SavedEventsScreen = ({ navigation }) => {
  const [savedEvents, setSavedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_URL = 'http://192.168.100.228:3000';

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchSavedEvents();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchSavedEvents = async () => {
    try {
      setLoading(true);
      
      // 1. Changed 'userData' to 'userName' to match your login code
      const storedUserName = await AsyncStorage.getItem('userName');
      
      if (!storedUserName) {
        console.log("No userName found in storage");
        setLoading(false);
        return;
      }

      // 2. Use storedUserName directly (no JSON.parse needed)
      const response = await fetch(`${API_URL}/api/user/saved-events/${storedUserName}`);
      const result = await response.json();

      if (result.status === 'Success') {
        setSavedEvents(result.data);
      }
    } catch (error) {
      console.error("Fetch Saved Events Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.notificationCircle} onPress={() => navigation.navigate('Notifications')}>
          <Image source={require('../../assets/icons/Doorbell.png')} style={styles.bellIcon} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Saved Events</Text>
        <Text style={styles.subTitle}>Your favorite events in one place</Text>

        {loading ? (
          <ActivityIndicator color="#008E6D" size="large" />
        ) : savedEvents.length > 0 ? (
          savedEvents.map((event) => (
            <TouchableOpacity 
              key={event._id} 
              style={styles.eventCard}
              onPress={() => navigation.navigate('Inside', { eventData: event })}
            >
              <Image 
                source={event.image ? { uri: event.image } : require('../../assets/images/image15.png')} 
                style={styles.eventImage} 
              />
              
              <View style={styles.eventContent}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitleText}>{event.title}</Text>
                  <Text style={styles.eventSubText}>{event.location}</Text>
                  <Text style={styles.eventSubText}>{event.date} • {event.time}</Text>
                </View>
                
                <View style={styles.priceSection}>
                  <Text style={styles.priceText}>
                    {event.price === '0' || !event.price ? 'Free' : `£ ${event.price}`}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text style={{ textAlign: 'center', color: '#666', marginTop: 50 }}>No saved events yet.</Text>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, marginTop: 40 },
  backText: { color: '#001D1D', fontSize: 16, fontWeight: 'bold' },
  notificationCircle: { width: 40, height: 40, backgroundColor: '#008E6D', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bellIcon: { width: 20, height: 20, tintColor: '#FFFFFF' },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#008E6D', marginTop: 10 },
  subTitle: { fontSize: 14, color: '#666666', marginTop: 5, marginBottom: 30 },
  eventCard: { flexDirection: 'row', backgroundColor: '#012D2E', borderRadius: 15, padding: 12, marginBottom: 10, alignItems: 'center' },
  eventImage: { width: 65, height: 65, borderRadius: 12 },
  eventContent: { flex: 1, flexDirection: 'row', marginLeft: 15, justifyContent: 'space-between', alignItems: 'center' },
  eventInfo: { flex: 1 },
  eventTitleText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14, marginBottom: 4 },
  eventSubText: { color: '#EEEEEE', fontSize: 11, opacity: 0.8, marginTop: 1 },
  priceSection: { marginLeft: 10 },
  priceText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
});

export default SavedEventsScreen;