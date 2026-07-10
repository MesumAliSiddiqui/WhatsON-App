import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, SafeAreaView, StatusBar, Dimensions, Linking, 
  ImageBackground, Platform, Alert, Share, Modal
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
// --- REDUX PROFILE IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
// Note: Adjust these action names to match your profileSlice exports (e.g., saveEvent, checkEventStatus)
// If your profileSlice doesn't handle sync yet, this implementation provides clean placeholders.

const { width } = Dimensions.get('window');

// Fallback image asset constants to match component states safely
const HERO_FALLBACK = require('../../assets/images/image24.png');

const InsideScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const event = route.params?.eventData;

  const [isSaved, setIsSaved] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLocalAsset, setIsLocalAsset] = useState(false);
  
  const API_URL = 'http://192.168.100.228:3000';

  useEffect(() => {
    checkIfSaved();
  }, []);

  // Helper to safely handle both remote URIs and local require() statements in the modal viewer
  const openImage = (imageSource, isLocal = false) => {
    if (!imageSource || imageSource === 'fallback') {
      setSelectedImage(HERO_FALLBACK);
      setIsLocalAsset(true);
    } else {
      setSelectedImage(imageSource);
      setIsLocalAsset(isLocal);
    }
    setModalVisible(true);
  };

  const handleShare = async () => {
    try {
      const result = await Share.share({
        title: event?.title || "Check out this event!",
        message: `Check out ${event?.title || 'this live performance'} at ${event?.location || 'our venue'}!\n\nDate: ${event?.date}\nTime: ${event?.time}\n\nJoin us for an amazing experience!`,
        url: event?.image || '', 
      });
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const checkIfSaved = async () => {
    try {
      const storedUserName = await AsyncStorage.getItem('userName');
      if (storedUserName && event?._id) {
        const response = await fetch(`${API_URL}/api/user/saved-events/${storedUserName}`);
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const result = await response.json();
          if (result.status === 'Success') {
            const saved = result.data.some(e => e._id === event._id);
            setIsSaved(saved);
          }
        }
      }
    } catch (error) {
      console.log("Check Saved Error:", error);
    }
  };

  const toggleSave = async () => {
    try {
      const storedUserName = await AsyncStorage.getItem('userName');
      if (!storedUserName) {
        Alert.alert("Login Required", "Please login to save events.");
        return;
      }

      const response = await fetch(`${API_URL}/api/user/save-event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userName: storedUserName,
          eventId: event._id 
        })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.status === 'Success') {
          setIsSaved(result.saved);
        }
      } else {
        const errorText = await response.text();
        console.error("Save Event Failed:", errorText);
        Alert.alert("Error", "Could not update saved events.");
      }
    } catch (error) {
      console.error("Network Error:", error);
    }
  };

  const openMap = () => {
    const locationQuery = event?.location || "Marylebone London";
    const encodedLocation = encodeURIComponent(locationQuery);
    const url = Platform.select({
      ios: `maps:0,0?q=${encodedLocation}`,
      android: `geo:0,0?q=${encodedLocation}`
    });
    Linking.openURL(url).catch((err) => console.error("Couldn't load map", err));
  }; 

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Hero Banner Area */}
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={() => openImage(event?.image || null, !event?.image)}
        >
          <ImageBackground 
            source={event?.image ? { uri: event.image } : HERO_FALLBACK} 
            style={styles.heroBackground}
            resizeMode="cover"
          >
            <LinearGradient
              colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.4)', '#FFFFFF']}
              style={styles.whiteFadeGradient}
            />

            <SafeAreaView>
              <View style={styles.headerControlsRow}>
                <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.headerCircleBtn}>
                  <Image source={require('../../assets/icons/Back.png')} style={styles.controlIcon} />
                </TouchableOpacity>
                
                <View style={styles.rightHeaderControls}>
                  <TouchableOpacity style={styles.headerCircleBtn} onPress={handleShare}>
                    <Image source={require('../../assets/icons/Share.png')} style={styles.controlIcon} />
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.headerCircleBtn, { marginLeft: 10 }]} 
                    onPress={toggleSave}
                  >
                    <Image 
                      source={require('../../assets/icons/Heart.png')} 
                      style={[styles.controlIcon, isSaved && { tintColor: '#FF0000' }]} 
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </SafeAreaView>

            <View style={styles.heroTextContainer}>
              <View style={styles.freeEntryBadge}>
                <Text style={styles.badgeText}>
                  {event?.price === '0' || !event?.price ? 'Free Entry' : `£${event.price}`}
                </Text>
              </View>

              <Text style={styles.mainTitleText}>{event?.title || "Live Music Performance"}</Text>
              
              <View style={styles.heroSubRow}>
                <Text style={styles.venueNameText}>{event?.category || "Venue Name"}</Text>
                <View style={{flexDirection: 'row', marginLeft: 6}}>
                  <View style={styles.dotSeparator} />
                  <View style={styles.dotSeparator} />
                  <View style={styles.dotSeparator} />
                </View>
              </View>

              <Text style={styles.dateTimeText}>{event?.date || "Fri, 16th Feb, 2026"}</Text>
              <Text style={styles.dateTimeText}>{event?.time || "6:00 PM"}</Text>
              <Text style={styles.addressText}>{event?.location || "No address specified"}</Text>
            </View>
          </ImageBackground>
        </TouchableOpacity>

        <Text style={styles.sectionTitleHeader}>About</Text>
        <Text style={styles.aboutBodyText}>{event?.description || "No description available."}</Text>

        <Text style={styles.sectionTitleHeader}>Venue Gallery</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.galleryScroll}>
          {event?.image ? (
            <View style={styles.galleryCardContainer}>
              <TouchableOpacity onPress={() => openImage(event.image, false)}>
                <Image source={{ uri: event.image }} style={styles.galleryImageItem} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyGalleryContainer}>
               <Text style={styles.emptyGalleryText}>No gallery images available.</Text>
            </View>
          )}
        </ScrollView>

        <TouchableOpacity activeOpacity={0.9} onPress={openMap}>
          <View style={styles.mapContainerBox}>
            <Image source={require('../../assets/images/image19.png')} style={styles.mapImageDisplay} resizeMode="cover" />
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.getDirectionsBtnCTA} onPress={openMap}>
          <Text style={styles.getDirectionsBtnText}>Get Directions</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Lightbox Overlay View Module */}
      <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.closeModalBtn} onPress={() => setModalVisible(false)}>
            <Text style={styles.closeModalText}>Close</Text>
          </TouchableOpacity>
          <Image 
            source={isLocalAsset ? selectedImage : { uri: selectedImage }} 
            style={styles.fullScreenImage} 
            resizeMode="contain" 
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 0 },
  heroBackground: { width: width, height: 400, justifyContent: 'space-between' },
  whiteFadeGradient: { ...StyleSheet.absoluteFillObject },
  headerControlsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 40 },
  rightHeaderControls: { flexDirection: 'row' },
  headerCircleBtn: { width: 38, height: 38, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  controlIcon: { width: 18, height: 18, tintColor: '#FFFFFF' },
  heroTextContainer: { paddingHorizontal: 20, paddingBottom: 30 },
  freeEntryBadge: { backgroundColor: '#008E6D', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignSelf: 'flex-start', marginBottom: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: 'bold' },
  mainTitleText: { fontSize: 26, fontWeight: 'bold', color: '#001D1D', marginBottom: 5 },
  heroSubRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  venueNameText: { fontSize: 14, color: '#444', fontWeight: '500' },
  dotSeparator: { width: 3, height: 3, backgroundColor: '#444', borderRadius: 1.5, marginLeft: 4 },
  dateTimeText: { fontSize: 13, color: '#666', marginTop: 2 },
  addressText: { fontSize: 13, color: '#666', marginTop: 2 },
  sectionTitleHeader: { fontSize: 18, fontWeight: 'bold', color: '#001D1D', marginTop: 30, marginBottom: 15, paddingHorizontal: 20 },
  aboutBodyText: { fontSize: 14, color: '#444', lineHeight: 21, paddingHorizontal: 20 },
  galleryScroll: { marginTop: 5 },
  galleryCardContainer: { marginRight: 12, paddingLeft: 20 },
  galleryImageItem: { width: width * 0.4, height: width * 0.3, borderRadius: 15 },
  emptyGalleryContainer: { paddingHorizontal: 20 },
  emptyGalleryText: { color: '#999', fontSize: 13, fontStyle: 'italic' },
  mapContainerBox: { borderRadius: 15, overflow: 'hidden', height: 160, marginTop: 30, marginHorizontal: 20 },
  mapImageDisplay: { width: '100%', height: '100%' },
  getDirectionsBtnCTA: { backgroundColor: '#74C33C', borderRadius: 25, height: 50, justifyContent: 'center', alignItems: 'center', marginTop: 30, marginBottom: 20, marginHorizontal: 20 },
  getDirectionsBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  fullScreenImage: { width: '100%', height: '80%' },
  closeModalBtn: { position: 'absolute', top: 50, right: 20, zIndex: 10, padding: 10 },
  closeModalText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' }
});

export default InsideScreen;