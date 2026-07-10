import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, 
  Image, SafeAreaView, TextInput, Dimensions, StatusBar, 
  Animated, Alert 
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
// --- REDUX IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile, fetchProfile } from '../store/slices/profileSlice.jsx';

const { width } = Dimensions.get('window');

const EditProfileScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { userName: initialUser } = route.params || { userName: 'user' };

  // 1. READ RAW GLOBAL PROFILE DATA FROM REDUX
  const { data: profileData, loading: reduxSaving } = useSelector((state) => state.profile);

  // 2. LOCAL BINDING FOR CONTROLLED INPUTS
  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState(initialUser); 
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  
  const slideAnim = useRef(new Animated.Value(-100)).current; 
  const timeoutRef = useRef(null);

  // Initial fetch if data isn't in Redux yet
  useEffect(() => {
    if (!profileData || profileData.userName !== initialUser) {
      dispatch(fetchProfile(initialUser));
    }
  }, [dispatch, initialUser, profileData]);

  // Sync Redux values to local state when loaded
  useEffect(() => {
    if (profileData) {
      setFullName(profileData.fullName || '');
      setUserName(profileData.userName || initialUser);
      setBio(profileData.bio || '');
      setWebsite(profileData.website || '');
      setProfilePic(profileData.profilePic || null);
    }
  }, [profileData, initialUser]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const pickImage = () => {
    const options = {
      mediaType: 'photo',
      includeBase64: true,
      maxWidth: 500,
      maxHeight: 500,
      quality: 0.7,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) return;
      if (response.errorCode) {
        Alert.alert('Error', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        const base64Image = `data:${asset.type};base64,${asset.base64}`;
        setProfilePic(base64Image); 
      }
    });
  };

  // 3. DISPATCH UPDATE VIA REDUX ACTION
  const handleSave = async () => {
    if (!fullName.trim()) {
        Alert.alert("Error", "Full Name cannot be empty.");
        return;
    }

    const payload = { fullName, userName, bio, website, profilePic };

    // unwrap() extracts the raw fulfillment value/error out of the async thunk promise lifecycle
    dispatch(updateProfile(payload))
      .unwrap()
      .then(() => {
        showSuccessToast();
      })
      .catch((error) => {
        Alert.alert("Save Failed", error || "Check your backend server settings configuration.");
      });
  };

  const showSuccessToast = () => {
    Animated.timing(slideAnim, { toValue: 20, duration: 400, useNativeDriver: true }).start();
    timeoutRef.current = setTimeout(() => {
      Animated.timing(slideAnim, { toValue: -120, duration: 400, useNativeDriver: true }).start();
    }, 2500);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <Animated.View style={[styles.successToast, { transform: [{ translateY: slideAnim }] }]}>
         <View style={styles.toastContent}>
            <Image source={require('../../assets/icons/Sparkles.png')} style={styles.toastIcon} />
            <Text style={styles.successText}>Profile Edited Successfully</Text>
         </View>
      </Animated.View>
      
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>Edit Profile</Text>
        <TouchableOpacity 
            style={[styles.editBadgeContainer, { opacity: reduxSaving ? 0.6 : 1 }]} 
            onPress={handleSave}
            disabled={reduxSaving}
        >
          <Text style={styles.editBadgeText}>{reduxSaving ? '...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image 
              source={profilePic ? { uri: profilePic } : require('../../assets/icons/Avatar.png')} 
              style={styles.avatarImage} 
            />
            <TouchableOpacity style={styles.cameraBadgeContainer} onPress={pickImage} activeOpacity={0.8}>
              <Image source={require('../../assets/icons/Camera.png')} style={styles.cameraIcon} />
            </TouchableOpacity>
          </View>
          <Text style={styles.editPictureLabel}>Edit Picture or Avatar</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <View style={styles.inputWrapperCapsule}>
            <TextInput value={fullName} onChangeText={setFullName} style={styles.textInputCapsule} placeholder="Full Name" placeholderTextColor="#999" />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Username (Unique ID)</Text>
          <View style={[styles.inputWrapperCapsule, { backgroundColor: '#EBEBEB' }]}>
            <TextInput value={userName} editable={false} style={[styles.textInputCapsule, {color: '#888'}]} />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Bio</Text>
          <View style={styles.inputWrapperRect}>
            <TextInput value={bio} onChangeText={setBio} style={styles.textInputRect} multiline maxLength={200} placeholder="Tell us about your venue..." placeholderTextColor="#999" />
          </View>
          <Text style={styles.counterText}>{(bio || '').length}/200</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Website</Text>
          <View style={styles.inputWrapperCapsule}>
            <TextInput value={website} onChangeText={setWebsite} style={styles.textInputCapsule} placeholder="https://yourvenue.com" placeholderTextColor="#999" autoCapitalize="none" />
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  successToast: { position: 'absolute', top: 10, left: 20, right: 20, backgroundColor: '#008E6D', borderRadius: 25, paddingVertical: 14, paddingHorizontal: 20, zIndex: 1000, elevation: 10 },
  toastContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  toastIcon: { width: 18, height: 18, marginRight: 10, tintColor: '#FFF' },
  successText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  scrollContent: { paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  backText: { color: '#003D3D', fontSize: 16, fontWeight: 'bold' },
  pageTitle: { fontSize: 18, fontWeight: 'bold', color: '#001D1D' },
  editBadgeContainer: { backgroundColor: '#008E6D', paddingHorizontal: 18, paddingVertical: 6, borderRadius: 15 },
  editBadgeText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  avatarSection: { alignItems: 'center', marginVertical: 25 },
  avatarContainer: { position: 'relative' },
  avatarImage: { width: 110, height: 110, borderRadius: 55, borderWidth: 1, borderColor: '#008E6D' },
  cameraBadgeContainer: { position: 'absolute', bottom: 3, right: 0, backgroundColor: '#F5F5F5', width: 34, height: 34, borderRadius: 17, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFFFFF', elevation: 3 },
  cameraIcon: { width: 18, height: 18, tintColor: '#000' },
  editPictureLabel: { fontSize: 13, color: '#000', marginTop: 12, fontWeight: '500' },
  inputSection: { marginBottom: 20 },
  inputLabel: { fontSize: 13, fontWeight: 'bold', color: '#AAAAAA', marginBottom: 8 },
  inputWrapperCapsule: { backgroundColor: '#F2F2F2', borderRadius: 25, height: 50, paddingHorizontal: 20, justifyContent: 'center' },
  textInputCapsule: { color: '#333333', fontSize: 14, paddingVertical: 0 },
  inputWrapperRect: { backgroundColor: '#F2F2F2', borderRadius: 15, minHeight: 100, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12 },
  textInputRect: { color: '#333333', fontSize: 14, textAlignVertical: 'top', padding: 0 },
  counterText: { fontSize: 11, color: '#AAAAAA', textAlign: 'right', marginTop: 5 },
});

export default EditProfileScreen;