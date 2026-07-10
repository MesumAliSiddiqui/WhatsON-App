import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  SafeAreaView, StatusBar, Dimensions, TextInput, ImageBackground, 
  Alert, ActivityIndicator, Platform, Modal, FlatList, Switch, KeyboardAvoidingView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import ImagePicker from 'react-native-image-crop-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { fetchAllEventsPipeline } from '../store/slices/eventsSlice';

const { width } = Dimensions.get('window');

const CreateEventScreen = ({ navigation, route }) => {
  const mapRef = useRef(null);
  const dispatch = useDispatch();
  const editData = route.params?.eventData;

  const [formData, setFormData] = useState({
    title: editData?.title || '',
    location: editData?.location || '', 
    coordinates: editData?.coordinates || null,
    date: editData?.date || '',
    time: editData?.time || '',
    category: editData?.category || 'Select Category',
    price: editData?.price || '',
    description: editData?.description || '',
    image: editData?.image || null,
  });

  const [isFree, setIsFree] = useState(editData?.price === '0');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [userEvents, setUserEvents] = useState([]); 
  const [fetchingEvents, setFetchingEvents] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [tempLocation, setTempLocation] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchUserEvents();
    }, [])
  );

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://192.168.100.228:3000/api/admin/categories');
      const result = await response.json();
      if (result.status === 'Success') setCategories(result.data);
    } catch (e) { console.log("Category Fetch Error:", e); }
  };

  const fetchUserEvents = async () => {
    setFetchingEvents(true);
    try {
      const userData = await AsyncStorage.getItem('user');
      const directUserName = await AsyncStorage.getItem('userName');
      
      let identifier = null;
      if (userData) {
        const parsed = JSON.parse(userData);
        identifier = parsed.userName || parsed.name || parsed.id;
      }
      if (!identifier && directUserName) {
        identifier = directUserName;
      }

      if (identifier) {
        const response = await fetch(`http://192.168.100.228:3000/api/events/creator/${identifier}`);
        const result = await response.json();
        
        if (result.status === 'Success') {
          setUserEvents(result.data);
        } else {
          setUserEvents([]);
        }
      }
    } catch (e) { 
      console.log("Events Fetch Error:", e); 
    } finally { 
      setFetchingEvents(false); 
    }
  };

  const toggleFree = (value) => {
    setIsFree(value);
    updateField('price', value ? '0' : '');
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) updateField('date', selectedDate.toLocaleDateString());
  };

  const onTimeChange = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const formattedTime = selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      updateField('time', formattedTime);
    }
  };

  const selectImage = () => {
    Alert.alert("Select Image", "Choose a source", [
      { text: "Gallery", onPress: () => openPicker('picker') },
      { text: "Cancel", style: "cancel" }
    ]);
  };

  const openPicker = (type) => {
    const method = type === 'camera' ? ImagePicker.openCamera : ImagePicker.openPicker;
    method({ width: 1000, height: 1000, cropping: true, includeBase64: true })
      .then(img => updateField('image', `data:${img.mime};base64,${img.data}`))
      .catch(e => console.log(e));
  };

  const handleConfirmLocation = () => {
    if (tempLocation) {
      setFormData(prev => ({
        ...prev,
        location: tempLocation.address,
        coordinates: tempLocation.coords
      }));
      setTempLocation(null);
      setShowMapModal(false);
    } else {
      Alert.alert("No Selection", "Please search for an address or tap on the map.");
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.image || formData.category === 'Select Category' || !formData.location) {
      return Alert.alert("Please Fill All Boxes");
    }
    setLoading(true);
    try {
      const userData = await AsyncStorage.getItem('user');
      const directUserName = await AsyncStorage.getItem('userName');
      
      let identifier = "Anonymous";
      if (userData) {
        const parsed = JSON.parse(userData);
        identifier = parsed.userName || parsed.name || "Anonymous";
      } else if (directUserName) {
        identifier = directUserName;
      }

      const payload = { ...formData, creator: identifier };
      
      const url = editData 
        ? `http://192.168.100.228:3000/api/events/update/${editData._id}`
        : 'http://192.168.100.228:3000/api/events/create';
      
      const res = await fetch(url, {
        method: editData ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      setLoading(false);
      if (result.status === 'Success') {
        Alert.alert("Success", "Event saved!");
        
        // CRITICAL ACTION: Re-trigger master store stream download to sync all categories instantly
        dispatch(fetchAllEventsPipeline());

        fetchUserEvents();
        if (!editData) setFormData({ title: '', location: '', coordinates: null, date: '', time: '', category: 'Select Category', price: '', description: '', image: null });
      }
    } catch (e) {
      setLoading(false);
      Alert.alert("Error", "Connection failed.");
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent} 
        keyboardShouldPersistTaps="handled"
      >
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        
        <ImageBackground source={require('../../assets/images/image28.png')} style={styles.headerBackground}>
          <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.5)', '#FFFFFF']} style={styles.whiteFadeGradient} />
          <SafeAreaView>
            <View style={styles.headerControls}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonCircle}>
                <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareButtonCircle} onPress={() => navigation.navigate('Notifications')}>
                <Image source={require('../../assets/icons/Doorbell.png')} style={styles.shareIcon} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </ImageBackground>

        <View style={styles.mainPadding}>
          <View style={styles.logisticsContainer}>
            <View style={styles.logisticsCard}>
              <Text style={styles.logTitle}>{userEvents?.length || 0}</Text>
              <Text style={styles.logSubtitle}>Events</Text>
            </View>
            <View style={styles.logisticsCard}>
              <Text style={styles.logTitle}>01</Text>
              <Text style={styles.logSubtitle}>Active</Text>
            </View>
            <View style={styles.logisticsCard}>
              <Text style={styles.logTitle}>{categories.length}</Text>
              <Text style={styles.logSubtitle}>Categories</Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Events</Text>
          </View>

          <View style={styles.yourEventsListContainer}>
            {fetchingEvents ? (
              <ActivityIndicator color="#008E6D" style={{ marginTop: 20 }} />
            ) : (
              <FlatList
                horizontal
                data={userEvents}
                keyExtractor={(item, index) => item._id || index.toString()}
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity 
                    style={styles.userEventCard}
                    onPress={() => navigation.navigate('Inside', { eventData: item })}
                  >
                    <Image source={{ uri: item.image }} style={styles.userEventImage} />
                    <Text numberOfLines={1} style={styles.userEventTitle}>{item.title}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No events created yet.</Text>}
              />
            )}
          </View>

          <View style={styles.formContent}>
            <View style={styles.formCardHeader}>
              <Text style={styles.formCardTitle}>{editData ? "Update Event" : "New Event"}</Text>
            </View>

            <TouchableOpacity style={styles.uploadImageContainer} onPress={selectImage}>
              {formData.image ? 
                <Image source={{ uri: formData.image }} style={styles.previewImage} /> 
                : <Text style={styles.uploadText}>Upload Event Image</Text>}
            </TouchableOpacity>

            <Text style={styles.inputLabel}>Event Title*</Text>
            <View style={styles.inputContainer}>
              <TextInput placeholder="Friday Night DJ Set" placeholderTextColor="#999" style={styles.textInput} value={formData.title} onChangeText={v => updateField('title', v)} />
            </View>

            <Text style={styles.inputLabel}>Location / Venue Address*</Text>
            <TouchableOpacity style={[styles.inputContainer, styles.locationPickerBtn]} onPress={() => setShowMapModal(true)}>
              <Text numberOfLines={1} style={[styles.dropdownText, !formData.location && {color: '#999'}]}>
                {formData.location || "Search or pick on map"}
              </Text>
            </TouchableOpacity>

            <View style={styles.rowInputs}>
              <View style={styles.halfWidthInput}>
                <Text style={styles.inputLabel}>Date*</Text>
                <TouchableOpacity style={styles.inputContainer} onPress={() => setShowDatePicker(true)}>
                  <Text style={styles.dropdownText}>{formData.date || "mm/dd/yyyy"}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.halfWidthInput}>
                <Text style={styles.inputLabel}>Time*</Text>
                <TouchableOpacity style={styles.inputContainer} onPress={() => setShowTimePicker(true)}>
                  <Text style={styles.dropdownText}>{formData.time || "--:--"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.rowInputs}>
              <View style={styles.halfWidthInput}>
                <Text style={styles.inputLabel}>Category*</Text>
                <TouchableOpacity style={styles.inputContainer} onPress={() => setShowCatModal(true)}>
                  <Text style={styles.dropdownText}>{formData.category}</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.halfWidthInput}>
                <View style={styles.labelRow}>
                  <Text style={styles.inputLabel}>Price*</Text>
                  <View style={styles.toggleRow}>
                    <Text style={styles.freeLabel}>Free</Text>
                    <Switch value={isFree} onValueChange={toggleFree} trackColor={{ false: "#767577", true: "#74C33C" }} />
                  </View>
                </View>
                <View style={[styles.inputContainer, isFree && { opacity: 0.6 }]}>
                  <TextInput placeholder="£20" placeholderTextColor="#999" style={styles.textInput} value={formData.price} editable={!isFree} keyboardType="numeric" onChangeText={v => updateField('price', v)} />
                </View>
              </View>
            </View>

            <Text style={styles.inputLabel}>Description*</Text>
            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <TextInput placeholder="Describe the event" placeholderTextColor="#999" multiline style={[styles.textInput, styles.textArea]} value={formData.description} onChangeText={v => updateField('description', v)} />
            </View>

            <TouchableOpacity style={styles.createButton} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.createButtonText}>{editData ? "Update Event" : "Create An Event"}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* --- MAP MODAL --- */}
      <Modal visible={showMapModal} animationType="slide">
        <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
          <MapView
            ref={mapRef}
            style={{ flex: 1 }}
            provider={PROVIDER_GOOGLE}
            initialRegion={{
              latitude: formData.coordinates?.latitude || 24.8607,
              longitude: formData.coordinates?.longitude || 67.0011,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            onPress={(e) => setTempLocation({ address: "Pinned Location", coords: e.nativeEvent.coordinate })}
          >
            {tempLocation && <Marker coordinate={tempLocation.coords} pinColor="#008E6D" />}
          </MapView>

          <View style={styles.mapSearchWrapper}>
            <GooglePlacesAutocomplete
              placeholder='Search event location...'
              fetchDetails={true}
              enablePoweredByContainer={false}
              minLength={2}
              debounce={400}
              onPress={(data, details = null) => {
                if(details) {
                  const loc = {
                    address: data.description,
                    coords: {
                      latitude: details.geometry.location.lat,
                      longitude: details.geometry.location.lng,
                    }
                  };
                  setTempLocation(loc);
                  mapRef.current?.animateToRegion({ ...loc.coords, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 1000);
                }
              }}
              query={{ key: 'AIzaSyB5_sDpbup8CuI_AWOcEGg5cj76kXcFuMw', language: 'en', types: 'geocode' }}
              styles={{
                textInput: styles.mapSearchInput,
                container: { flex: 0 },
                listView: { ...styles.mapListView, zIndex: 1000, elevation: 5 },
                description: { color: '#000' },
                row: { backgroundColor: '#fff' }
              }}
            />
          </View>

          <View style={styles.mapFooter}>
            <TouchableOpacity style={styles.cancelMapBtn} onPress={() => setShowMapModal(false)}>
              <Text style={styles.cancelMapText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmMapBtn} onPress={handleConfirmLocation}>
              <Text style={styles.confirmMapText}>Confirm Location</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {showDatePicker && <DateTimePicker value={new Date()} mode="date" display="default" onChange={onDateChange} />}
      {showTimePicker && <DateTimePicker value={new Date()} mode="time" display="default" onChange={onTimeChange} />}

      <Modal visible={showCatModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <FlatList
              data={categories}
              keyExtractor={(item, index) => item._id || index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.catItem} onPress={() => { updateField('category', item.name); setShowCatModal(false); }}>
                  <Text style={styles.catItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity onPress={() => setShowCatModal(false)}><Text style={styles.modalCloseText}>Close</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 40 },
  mainPadding: { paddingHorizontal: 20 },
  headerBackground: { width: width, height: 260 },
  whiteFadeGradient: { ...StyleSheet.absoluteFillObject },
  headerControls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 50, paddingHorizontal: 10 },
  backButtonCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  backIcon: { width: 22, height: 22, tintColor: '#000' },
  shareButtonCircle: { width: 35, height: 35, backgroundColor: '#008E6D', borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  shareIcon: { width: 18, height: 18, tintColor: '#FFF' },
  logisticsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, marginBottom: 25 },
  logisticsCard: { backgroundColor: '#042929', width: (width - 60) / 3, height: 90, justifyContent: 'center', alignItems: 'center', borderRadius: 15 },
  logTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  logSubtitle: { color: '#74C33C', fontSize: 11, marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#000' },
  yourEventsListContainer: { marginBottom: 25, minHeight: 110 },
  userEventCard: { width: 110, marginRight: 15 },
  userEventImage: { width: 110, height: 70, borderRadius: 12, backgroundColor: '#EEE' },
  userEventTitle: { fontSize: 12, fontWeight: 'bold', color: '#333', marginTop: 5 },
  emptyText: { color: '#999', fontSize: 13, fontStyle: 'italic', marginTop: 10 },
  formCardHeader: { marginBottom: 20 },
  formCardTitle: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  uploadImageContainer: { backgroundColor: '#008E6D', height: 180, justifyContent: 'center', alignItems: 'center', borderRadius: 20, marginBottom: 20, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%', borderRadius: 20, resizeMode: 'cover' },
  uploadText: { color: '#FFFF', fontSize: 14 },
  inputLabel: { fontSize: 14, fontWeight: 'bold', color: '#000', marginBottom: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  toggleRow: { flexDirection: 'row', alignItems: 'center' },
  freeLabel: { fontSize: 12, color: '#666', marginRight: 5, fontWeight: 'bold' },
  inputContainer: { backgroundColor: '#042929', borderRadius: 15, paddingHorizontal: 15, height: 50, justifyContent: 'center', marginBottom: 15 },
  locationPickerBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  textInput: { color: '#FFFFFF', fontSize: 14, padding: 0 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  halfWidthInput: { width: '48%' },
  dropdownText: { color: '#FFF', fontSize: 14 },
  textAreaContainer: { height: 100, alignItems: 'flex-start', paddingVertical: 10 },
  textArea: { flex: 1, width: '100%', textAlignVertical: 'top' },
  createButton: { backgroundColor: '#74C33C', height: 55, justifyContent: 'center', alignItems: 'center', borderRadius: 30, marginTop: 10 },
  createButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: 400 },
  catItem: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  catItemText: { fontSize: 16, color: '#333' },
  modalCloseText: { color: 'red', textAlign: 'center', marginTop: 10, fontWeight: 'bold' },
  mapSearchWrapper: { position: 'absolute', top: 20, width: '92%', alignSelf: 'center', zIndex: 100 },
  mapSearchInput: { height: 45, backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 15, elevation: 5, color: '#000'},
  mapListView: { backgroundColor: '#FFF', borderRadius: 8, elevation: 5, marginTop: 5 },
  mapFooter: { flexDirection: 'row', padding: 15, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#EEE' },
  cancelMapBtn: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cancelMapText: { color: 'red', fontWeight: 'bold' },
  confirmMapBtn: { flex: 2, height: 45, backgroundColor: '#74C33C', borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  confirmMapText: { color: '#FFF', fontWeight: 'bold' }
});

export default CreateEventScreen;