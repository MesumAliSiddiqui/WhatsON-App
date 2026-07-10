import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, SafeAreaView, Dimensions, StatusBar, ActivityIndicator, TextInput
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { 
  fetchAdminDashboardData, 
  addAdminItem, 
  deleteAdminItem, 
  modifyUserPrivileges 
} from '../store/slices/adminSlice';

const { width } = Dimensions.get('window');

const StatCard = ({ icon, value, label }) => (
  <View style={styles.statCard}>
    <Image source={icon} style={styles.statIcon} />
    <Text style={styles.statValue}>{value || '0'}</Text>
    <Text style={styles.statChange}>{label}</Text>
  </View>
);

const AdminPanelScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  
  // Sourcing pristine states instantly out of the Global Redux Core
  const { 
    adminStats, categories, cities, users, allEvents, todaysEventsCount, loading 
  } = useSelector((state) => state.admin);

  const [activeSegment, setActiveSegment] = useState('Overview');
  const [selectedCity, setSelectedCity] = useState('All');
  const [newItemName, setNewItemName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [analyticsFilter, setAnalyticsFilter] = useState('Weekly');
  const [analyticsMetric, setAnalyticsMetric] = useState('Users');

  useEffect(() => {
    dispatch(fetchAdminDashboardData(selectedCity));
  }, [selectedCity, dispatch]);

  const recentEvents = useMemo(() => allEvents.slice(0, 4), [allEvents]);

  const chartData = useMemo(() => {
    return Array(12).fill(0).map(() => Math.floor(Math.random() * 60) + 20);
  }, [analyticsMetric, analyticsFilter]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter(e => 
      (e.title || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allEvents, searchQuery]);

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = (u.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'All' || 
        (statusFilter === 'Active' ? u.status !== 'blocked' : u.status === 'blocked');
      return matchesSearch && matchesStatus;
    });
  }, [users, searchQuery, statusFilter]);

  const handleAddItem = () => {
    if (!newItemName.trim()) return;
    dispatch(addAdminItem({ type: activeSegment, name: newItemName, selectedCity }));
    setNewItemName('');
  };

  const handleDeleteItem = (id) => {
    dispatch(deleteAdminItem({ type: activeSegment, id, selectedCity }));
  };

  const handleUserAction = (userId, currentStatus) => {
    const action = currentStatus === 'blocked' ? 'active' : 'blocked';
    dispatch(modifyUserPrivileges({ userId, action, selectedCity }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.mainTitle}>Admin Panel</Text>

        <View style={styles.segmentContainer}>
          {['Overview', 'Venues', 'Categories', 'Cities', 'Users'].map((segment) => (
            <TouchableOpacity 
              key={segment} 
              style={[styles.segmentButton, activeSegment === segment && styles.segmentButtonActive]}
              onPress={() => { 
                setActiveSegment(segment); 
                setNewItemName(''); 
                setSearchQuery('');
                setStatusFilter('All');
              }}
            >
              <Text style={[styles.segmentText, activeSegment === segment && styles.segmentTextActive]}>
                {segment}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#008E6D" style={{ marginTop: 50 }} />
        ) : (
          <>
            {activeSegment === 'Overview' && (
              <>
                <View style={styles.gridContainer}>
                  <StatCard icon={require('../../assets/icons/CalendarPlus.png')} value={allEvents.length} label="Total Events" />
                  <StatCard icon={require('../../assets/icons/User-Male.png')} value={adminStats.totalUsers} label="Total Users" />
                  <StatCard icon={require('../../assets/icons/Today.png')} value={todaysEventsCount} label="Today's Events" />
                  <StatCard icon={require('../../assets/icons/Eye-Green.png')} value={adminStats.totalViews} label="Views" />
                </View>

                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Platform Growth</Text>
                  <View style={styles.miniFilterRow}>
                    {['Daily', 'Weekly', 'Monthly'].map(f => (
                      <TouchableOpacity key={f} onPress={() => setAnalyticsFilter(f)}>
                        <Text style={[styles.miniFilterText, analyticsFilter === f && styles.miniFilterActive]}>{f}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.growthContainer}>
                  <View style={styles.metricToggleRow}>
                    {['Users', 'Venues', 'Engagement'].map(m => (
                      <TouchableOpacity key={m} style={[styles.metricTab, analyticsMetric === m && styles.metricTabActive]} onPress={() => setAnalyticsMetric(m)}>
                        <Text style={styles.metricTabText}>{m}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={styles.chartContainer}>
                    {chartData.map((h, i) => (
                      <View key={i} style={[styles.growthBar, { height: h }]} />
                    ))}
                  </View>
                </View>

                <Text style={[styles.sectionTitle, { marginBottom: 15 }]}>Recent Events</Text>
                {recentEvents.map((event) => (
                  <View key={event._id} style={styles.recentVenueCard}>
                    <Image 
                      source={event.image ? { uri: event.image } : require('../../assets/images/image20.png')} 
                      style={styles.recentVenueImg} 
                    />
                    <View style={styles.recentVenueInfo}>
                      <Text style={styles.recentVenueName} numberOfLines={1}>{event.title}</Text>
                      <Text style={styles.recentVenueTime}>{event.location} • {event.time}</Text>
                    </View>
                    <View style={[styles.recentStatusBadge, { backgroundColor: '#00CC8833' }]}>
                      <Text style={[styles.recentStatusText, { color: '#00CC88' }]}>
                        {!event.price || event.price === "0" ? "Free" : `£${event.price}`}
                      </Text>
                    </View>
                  </View>
                ))}
              </>
            )}

            {activeSegment === 'Venues' && (
              <View>
                <TextInput 
                  style={[styles.input, {marginBottom: 10}]} 
                  placeholder="Search events..." 
                  placeholderTextColor="#999"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                <View style={styles.managementList}>
                  {filteredEvents.map((event) => (
                    <View key={event._id} style={styles.managementCard}>
                      <View style={styles.venueHeader}>
                        <Image source={event.image ? { uri: event.image } : require('../../assets/images/image20.png')} style={styles.venueImage} />
                        <View style={styles.venueInfo}>
                          <Text style={styles.venueName}>{event.title}</Text>
                          <Text style={{color: '#FFF', opacity: 0.7}}>{event.location}</Text>
                        </View>
                      </View>
                      <View style={styles.actionRow}>
                        <Text style={styles.itemName}>Posted by: {event.creator || 'Unknown User'}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {(activeSegment === 'Categories' || activeSegment === 'Cities') && (
              <View style={styles.managementList}>
                <View style={styles.addInputRow}>
                  <TextInput 
                    style={styles.input} 
                    placeholder={`Add new ${activeSegment.slice(0, -1)}...`} 
                    placeholderTextColor="#999"
                    value={newItemName}
                    onChangeText={setNewItemName}
                  />
                  <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
                    <Text style={styles.addButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
                {(activeSegment === 'Categories' ? categories : cities).map((item) => (
                  <View key={item.id} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <TouchableOpacity onPress={() => handleDeleteItem(item.id)}>
                      <Text style={styles.deleteText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {activeSegment === 'Users' && (
              <View style={styles.managementList}>
                 <TextInput 
                  style={[styles.input, {marginBottom: 10}]} 
                  placeholder="Search users..." 
                  placeholderTextColor="#999"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {filteredUsers.map((user) => (
                  <View key={user.id} style={styles.managementCard}>
                    <View style={styles.venueHeader}>
                      <Image source={require('../../assets/icons/User-Male.png')} style={styles.venueImage} />
                      <View style={styles.venueInfo}>
                        <Text style={styles.venueName}>{user.name || 'User'}</Text>
                        <Text style={{color: '#FFF', opacity: 0.6}}>{user.email}</Text>
                      </View>
                    </View>
                    <View style={styles.actionRow}>
                      <TouchableOpacity 
                        style={styles.actionBtn} 
                        onPress={() => handleUserAction(user.id, user.status)}
                      >
                        <Text style={styles.btnTextApprove}>{user.status === 'blocked' ? 'Unblock' : 'Block'}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 50 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 60 },
  backText: { color: '#012D2E', fontSize: 18, fontWeight: 'bold' },
  mainTitle: { fontSize: 34, fontWeight: 'bold', color: '#008E6D', marginVertical: 15 },
  segmentContainer: { flexDirection: 'row', backgroundColor: '#012D2E', borderRadius: 10, height: 60, alignItems: 'center', paddingHorizontal: 5, marginBottom: 20 },
  segmentButton: { flex: 1, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  segmentButtonActive: { backgroundColor: '#008E6D' },
  segmentText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  segmentTextActive: { color: '#FFF' },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: width * 0.43, backgroundColor: '#012D2E', borderRadius: 12, padding: 15, marginBottom: 15 },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  statChange: { fontSize: 10, color: '#FFF', opacity: 0.7, marginTop: 4 },
  statIcon: { width: 20, height: 20, marginBottom: 8, tintColor: '#00CC88' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 10 },
  miniFilterRow: { flexDirection: 'row' },
  miniFilterText: { color: '#012D2E', fontSize: 10, marginLeft: 10, opacity: 0.5 },
  miniFilterActive: { fontWeight: 'bold', opacity: 1, color: '#008E6D' },
  growthContainer: { backgroundColor: '#012D2E', padding: 15, borderRadius: 12, marginBottom: 20 },
  metricToggleRow: { flexDirection: 'row', marginBottom: 15 },
  metricTab: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 15, marginRight: 8, backgroundColor: '#0A3D3E' },
  metricTabActive: { backgroundColor: '#008E6D' },
  metricTabText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 80, paddingBottom: 10 },
  growthBar: { width: width * 0.05, backgroundColor: '#00CC88', borderRadius: 3 },
  managementCard: { backgroundColor: '#012D2E', borderRadius: 15, padding: 15, marginBottom: 15 },
  venueHeader: { flexDirection: 'row', alignItems: 'center' },
  venueImage: { width: 50, height: 50, borderRadius: 10 },
  venueInfo: { marginLeft: 15, flex: 1 },
  venueName: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  actionRow: { flexDirection: 'row', marginTop: 15, borderTopWidth: 1, borderTopColor: '#0A3D3E', paddingTop: 10, alignItems: 'center' },
  actionBtn: { marginRight: 20 },
  btnTextApprove: { color: '#00CC88', fontWeight: 'bold' },
  addInputRow: { flexDirection: 'row', marginBottom: 20 },
  input: { flex: 1, height: 45, backgroundColor: '#012D2E', borderRadius: 8, paddingHorizontal: 15, color: '#F5F5F5' },
  addButton: { backgroundColor: '#008E6D', paddingHorizontal: 20, justifyContent: 'center', borderRadius: 8, marginLeft: 10 },
  addButtonText: { color: '#FFF', fontWeight: 'bold' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#012D2E', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center' },
  itemName: { color: '#FFF', fontSize: 16 },
  deleteText: { color: '#FF4D4D', fontWeight: 'bold' },
  recentVenueCard: { flexDirection: 'row', backgroundColor: '#012D2E', borderRadius: 12, padding: 12, marginBottom: 10, alignItems: 'center' },
  recentVenueImg: { width: 45, height: 45, borderRadius: 8 },
  recentVenueInfo: { flex: 1, marginLeft: 12 },
  recentVenueName: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  recentVenueTime: { color: '#FFF', fontSize: 11, opacity: 0.6, marginTop: 2 },
  recentStatusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  recentStatusText: { fontSize: 10, fontWeight: 'bold' }
});

export default AdminPanelScreen;