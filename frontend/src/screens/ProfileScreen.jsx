import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, Image, 
  TouchableOpacity, SafeAreaView, Dimensions, StatusBar, Linking 
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ route, navigation }) => {
  // --- 1. HOOKS ---
  const isFocused = useIsFocused(); 
  
  const [fullName, setFullName] = useState('Loading...');
  const [userNameDisplay, setUserNameDisplay] = useState('@...');
  const [bio, setBio] = useState('Fetching profile data...');
  const [website, setWebsite] = useState('');
  const [profilePic, setProfilePic] = useState(null);
  const [activeUserName, setActiveUserName] = useState('');
  const [isAdmin, setIsAdmin] = useState(false); // NEW STATE FOR ADMIN CHECK

  // --- 2. LOGIC ---
  useEffect(() => {
    if (!isFocused) return;

    const fetchProfile = async () => {
      try {
        // Check Admin Status first
        const adminStatus = await AsyncStorage.getItem('isAdmin');
        setIsAdmin(adminStatus === 'true');

        let currentUser = route?.params?.userName;

        if (!currentUser) {
          currentUser = await AsyncStorage.getItem('userName');
        }

        if (!currentUser) {
          setFullName('Guest User');
          setUserNameDisplay('@guest');
          setBio('Please login to see your profile');
          setActiveUserName('');
          return;
        }

        setActiveUserName(currentUser);

        const response = await fetch(`http://192.168.100.228:3000/api/profile/${currentUser}`);
        const result = await response.json();

        if (response.ok && result.data) {
          setFullName(result.data.fullName || 'No Name');
          setUserNameDisplay(`@${result.data.userName}`);
          setBio(result.data.bio || 'No bio available');
          setWebsite(result.data.website || '');
          setProfilePic(result.data.profilePic || null);
        }
      } catch (error) {
         console.log("Profile Fetch Error:", error);
      }
    };

    fetchProfile();
  }, [isFocused, route?.params?.userName]); 

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userName');
    await AsyncStorage.removeItem('isAdmin'); // Clear Admin status on logout
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  // --- 3. UI OPTIONS LIST ---
  const profileOptions = [
    { id: '1', title: 'Saved Events', sub: 'Your favourite events', icon: require('../../assets/icons/Heart.png'), screen: 'SavedEvents' },
    { id: '2', title: 'Create Events', sub: 'Create your events', icon: require('../../assets/icons/Edit-Pencil.png'), screen: 'Edit' },
    { id: '3', title: 'Notifications', sub: 'Manage your alerts', icon: require('../../assets/icons/Doorbell.png'), screen: 'NotificationSetting' },
    { id: '4', title: 'Location', sub: 'Belfast, Northern Ireland', icon: require('../../assets/icons/Map-Pin.png'), screen: 'Location' },
    { id: '5', title: 'Help & Support', sub: 'FAQs and contact', icon: require('../../assets/icons/Help.png'), screen: 'HelpSupport' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingsCircle} onPress={() => navigation.navigate('Notifications')}>
            <Image source={require('../../assets/icons/Doorbell.png')} style={styles.settingsIcon} />
          </TouchableOpacity>
        </View>

        <Text style={styles.mainTitle}>Profile</Text>

        {/* User Info Section */}
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Image 
              source={profilePic ? { uri: profilePic } : require('../../assets/icons/Avatar.png')} 
              style={styles.avatarImage} 
            />
            
          </View>
          <View style={styles.userText}>
            <Text style={styles.userNameDisplay}>{fullName}</Text>
            <Text style={styles.userHandleDisplay}>{userNameDisplay}</Text>
            <Text style={styles.userBioDisplay}>{bio}</Text>
            {website ? (
              <TouchableOpacity onPress={() => Linking.openURL(website.startsWith('http') ? website : `https://${website}`)}>
                <Text style={styles.websiteLink}>{website}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Edit Button */}
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => navigation.navigate('EditProfile', { userName: activeUserName })}
        >
          <Image source={require('../../assets/icons/Edit-Pencil.png')} style={styles.editIcon} />
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>

        {/* Action Buttons Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.darkActionButton} onPress={handleLogout}>
            <Image source={require('../../assets/icons/Profile.png')} style={[styles.actionIcon, { tintColor: '#FFF' }]} />
            <Text style={[styles.actionText, { color: '#FFF' }]}>Logout</Text>
          </TouchableOpacity>
          
          {/* ONLY SHOW ADMIN PANEL IF isAdmin IS TRUE */}
          {isAdmin && (
            <TouchableOpacity style={styles.darkActionButton} onPress={() => navigation.navigate('AdminPanel')}>
              <Image source={require('../../assets/icons/Workspace.png')} style={styles.actionIcon} />
              <Text style={styles.actionText}>Admin panel</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Options List */}
        <View style={styles.optionsList}>
          {profileOptions.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.optionItem} 
              onPress={() => item.screen && navigation.navigate(item.screen)}
            >
              <View style={styles.optionLeft}>
                <View style={styles.iconCircle}>
                  <Image source={item.icon} style={styles.innerIcon} />
                </View>
                <View style={styles.optionTextContainer}>
                  <Text style={styles.optionTitle}>{item.title}</Text>
                  <Text style={styles.optionSub}>{item.sub}</Text>
                </View>
              </View>
              <Image source={require('../../assets/icons/Forward.png')} style={styles.arrowIcon} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 0 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF'},
  scrollContent: { paddingHorizontal: 15, paddingBottom: 120 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40 },
  backText: { fontSize: 18, color: '#012D2E', fontWeight: 'bold', marginLeft: 10, marginTop: 15},
  settingsCircle: { width: 42, height: 42, backgroundColor: '#008E6D', borderRadius: 21, justifyContent: 'center', alignItems: 'center', marginTop: 15 },
  settingsIcon: { width: 22, height: 22 },
  mainTitle: { fontSize: 35, fontWeight: 'bold', color: '#008E6D', marginTop: 20, marginBottom: 25 },
  userSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 25 },
  avatarContainer: { position: 'relative' },
  avatarImage: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#008E6D'},
  cameraBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: '#74C33C', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  cameraIcon: { width: 14, height: 14 },
  userText: { marginLeft: 20, flex: 1 },
  userNameDisplay: { fontSize: 25, fontWeight: 'bold', color: '#001D1D' },
  userHandleDisplay: { fontSize: 15, color: '#666', marginTop: 1, marginBottom: 5 },
  userBioDisplay: { fontSize: 15, color: '#333', marginTop: 8 },
  websiteLink: { fontSize: 14, color: '#008E6D', marginTop: 5, textDecorationLine: 'underline' },
  editButton: { backgroundColor: '#008E6D', flexDirection: 'row', height: 55, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 25, width: width * 0.9, alignSelf: 'center' },
  editIcon: { width: 20, height: 20, tintColor: '#FFF', marginRight: 10 },
  editButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 25 },
  darkActionButton: { backgroundColor: '#012D2E', width: width * 0.44, height: 100, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionIcon: { width: 28, height: 28, marginBottom: 8, tintColor: '#FFF' },
  actionText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  optionItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF', padding: 12, borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#F0F0F0' },
  optionLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconCircle: { width: 38, height: 38, backgroundColor: '#008E6D', borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  innerIcon: { width: 18, height: 18, tintColor: '#FFF' },
  optionTextContainer: { marginLeft: 15, flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: 'bold', color: '#001D1D' },
  optionSub: { fontSize: 11, color: '#666', marginTop: 2 },
  arrowIcon: { width: 12, height: 12, tintColor: '#CCC' },
});

export default ProfileScreen;