import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, 
  StatusBar, ActivityIndicator, RefreshControl, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import { 
  fetchNotificationsPipeline, 
  deleteNotificationsPipeline 
} from '../store/slices/notificationsSlice';

const NotificationScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  
  // Connect to Redux store values
  const { items: notifications, loading } = useSelector((state) => state.notifications);
  
  const [refreshing, setRefreshing] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const getUsernameAndTrigger = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const user = userData ? JSON.parse(userData) : { userName: 'guest' };
      return user.userName;
    } catch (e) {
      console.error("Storage Error:", e);
      return 'guest';
    }
  };

  const handleFetchNotifications = async () => {
    const userName = await getUsernameAndTrigger();
    dispatch(fetchNotificationsPipeline(userName));
    setRefreshing(false);
  };

  useEffect(() => { 
    handleFetchNotifications(); 
  }, []);

  const toggleSelection = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleDelete = async (type) => {
    const idsToDelete = type === 'all' ? notifications.map(n => n._id) : selectedIds;
    
    if (idsToDelete.length === 0) return;

    const userName = await getUsernameAndTrigger();

    dispatch(deleteNotificationsPipeline({ ids: idsToDelete, userName }))
      .unwrap()
      .then(() => {
        Alert.alert("Success", "Notifications deleted");
        setIsSelectionMode(false);
        setSelectedIds([]);
      })
      .catch((err) => {
        Alert.alert("Error", err || "Check your backend connection");
      });
  };

  const handleNotificationPress = (notif) => {
    if (isSelectionMode) {
      toggleSelection(notif._id);
    } else {
      // Navigates to 'Inside' screen using the eventId from the notification
      if (notif.type === 'event' && notif.relatedId) {
        navigation.navigate('Inside', { eventId: notif.relatedId });
      } else if (notif.type === 'suggestion') {
        navigation.navigate('Main', { screen: 'Search' });
      } else if (notif.type === 'update') {
        navigation.navigate('Main', { screen: 'Profile' });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.headerRow}>
        {!isSelectionMode ? (
          <>
            <TouchableOpacity style={styles.backButtonCircle} onPress={() => navigation?.goBack()}>
              <Text style={styles.backChevronText}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.mainTitle}>Notifications</Text>
            <TouchableOpacity onPress={() => handleDelete('all')}>
              <Text style={styles.deleteBtn}>Delete All</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity onPress={() => { setIsSelectionMode(false); setSelectedIds([]); }}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.mainTitle}>{selectedIds.length} Selected</Text>
            <TouchableOpacity onPress={() => handleDelete('selected')}>
              <Text style={[styles.deleteBtn, {color: 'red'}]}>Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {loading && notifications.length === 0 ? (
        <ActivityIndicator size="large" color="#008E6D" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView 
          contentContainerStyle={styles.scrollContent} 
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleFetchNotifications} />}
        >
          {notifications.map((notif) => (
            <TouchableOpacity 
              key={notif._id} 
              style={[styles.notifCard, selectedIds.includes(notif._id) && styles.selectedCard]}
              onPress={() => handleNotificationPress(notif)}
              onLongPress={() => { setIsSelectionMode(true); toggleSelection(notif._id); }}
            >
              {isSelectionMode && (
                <View style={[styles.checkbox, selectedIds.includes(notif._id) && styles.checkboxActive]} />
              )}
              <View style={{flex: 1}}>
                <View style={styles.cardHeader}>
                  <Text style={styles.notifTitleText}>{notif.title}</Text>
                </View>
                <Text style={styles.detailsText}>{notif.details}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 40, marginBottom: 20 },
  backButtonCircle: { width: 35, height: 35, backgroundColor: '#F7F7F7', borderRadius: 17.5, justifyContent: 'center', alignItems: 'center' },
  backChevronText: { fontSize: 28, color: '#333', marginTop: -3 },
  mainTitle: { fontSize: 20, fontWeight: 'bold' },
  notifCard: { flexDirection: 'row', backgroundColor: '#F7F7F7', borderRadius: 12, padding: 15, marginBottom: 10, alignItems: 'center' },
  selectedCard: { borderWidth: 2, borderColor: '#008E6D' },
  checkbox: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#CCC', marginRight: 15 },
  checkboxActive: { backgroundColor: '#008E6D', borderColor: '#008E6D' },
  cardHeader: { marginBottom: 5 },
  notifTitleText: { fontSize: 14, fontWeight: 'bold' },
  detailsText: { fontSize: 13, color: '#666' },
  deleteBtn: { color: '#008E6D', fontWeight: 'bold' },
  cancelBtn: { color: '#666', fontWeight: 'bold' }
});

export default NotificationScreen;