import React, { useState, useRef } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, 
  SafeAreaView, TextInput, Dimensions, StatusBar, Animated, ActivityIndicator 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const VenueLoginScreen = ({ route, navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check if we were sent here from a specific tab (like Profile)
  const { redirectTo } = route.params || {};

  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success'); 
  const slideAnim = useRef(new Animated.Value(-100)).current;

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    Animated.timing(slideAnim, {
      toValue: 60,
      duration: 500,
      useNativeDriver: true,
    }).start();

    setTimeout(() => {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, 2500);
  };

  const handleSocialLogin = async (type) => {
    showToast(`${type} login coming soon!`, 'error');
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showToast("Please fill in all fields", "error");
      return;
    }

    setLoading(true);
    try {
      // ADMIN CHECK LOGIC
      const ADMIN_ID = "ADMIN_WHATS_ON_2026"; // The same ID from your Web Panel
      const ADMIN_PASS = "admin123";

      const response = await fetch('http://192.168.100.228:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      const result = await response.json();

      if (response.ok && result.status === 'Success') {
        await AsyncStorage.setItem('userToken', result.token || 'valid_session_token');
        await AsyncStorage.setItem('userName', result.data.userName);
        
        // Save Admin Status if it matches your specific ID
        if (email.trim() === ADMIN_ID && password.trim() === ADMIN_PASS) {
            await AsyncStorage.setItem('isAdmin', 'true');
        } else {
            await AsyncStorage.setItem('isAdmin', 'false');
        }

        showToast("Login Successful!", "success");

        setTimeout(() => {
          if (redirectTo === 'Profile') {
            navigation.replace('Main', {
              screen: 'Profile',
              params: { userName: result.data.userName },
            });
          } else {
            navigation.replace('Main');
          }
        }, 1000);
      } else {
        showToast(result.message || "Invalid Email or Password", "error");
      }
    } catch (error) {
      showToast("Server unreachable. Check IP.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <Animated.View 
        style={[
          styles.toastContainer, 
          { transform: [{ translateY: slideAnim }], backgroundColor: toastType === 'success' ? '#008E6D' : '#E74C3C' }
        ]}
      >
        <View style={styles.toastContent}>
          <Image 
            source={toastType === 'success' ? require('../../assets/icons/Sparkles.png') : require('../../assets/icons/Happy.png')} 
            style={styles.toastIcon} 
          />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      </Animated.View>

      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Login</Text>

        <View style={styles.welcomeSection}>
          <View style={styles.smileIconContainer}>
            <Image source={require('../../assets/icons/Happy.png')} style={styles.smileIcon} resizeMode="contain" />
          </View>
          <Text style={styles.welcomeTitle}>Welcome back</Text>
          <Text style={styles.welcomeSubTitle}>Sign in to manage your venue</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Email</Text>
          <View style={styles.inputWrapper}>
            <Image source={require('../../assets/icons/mail.png')} style={styles.fieldIcon} />
            <TextInput 
              value={email}
              onChangeText={setEmail}
              style={styles.textInput}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#A2A2A2"
              placeholder="Youremailhere@gmail.com"
            />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Password</Text>
          <View style={styles.inputWrapper}>
            <Image source={require('../../assets/icons/padlock.png')} style={styles.fieldIcon} />
            <TextInput 
              value={password}
              onChangeText={setPassword}
              style={styles.textInput}
              secureTextEntry={!showPassword}
              placeholderTextColor="#A2A2A2"
              placeholder="************"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Image source={require('../../assets/icons/Eye.png')} style={[styles.eyeIcon, { opacity: showPassword ? 0.9 : 0.4 }]} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.forgetPassButton} onPress={() => navigation.navigate('Forgot')}>
          <Text style={styles.forgetPassText}>Forget Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.signInButton, { opacity: loading ? 0.7 : 1 }]} 
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.signInText}>Sign-In</Text>}
        </TouchableOpacity>

        <View style={styles.orSection}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>Or Continue With</Text>
          <View style={styles.orLine} />
        </View>

        <View style={styles.socialRow}>
          {[
            { id: 'Google', icon: require('../../assets/icons/Google.png') },
            { id: 'Apple', icon: require('../../assets/icons/Apple.png') },
            { id: 'Facebook', icon: require('../../assets/icons/Facebook.png') },
          ].map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.socialButton}
              onPress={() => handleSocialLogin(item.id)}
            >
              <Image source={item.icon} style={styles.socialIcon} resizeMode="contain" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.registerSection}>
          <Text style={styles.registerSubTitle}>Don't have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('RegisterVenue')}>
            <Text style={styles.registerLink}>Register</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  toastContainer: { position: 'absolute', top: 0, left: 20, right: 20, borderRadius: 25, paddingVertical: 15, paddingHorizontal: 20, zIndex: 9999, elevation: 10 },
  toastContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  toastIcon: { width: 20, height: 20, marginRight: 12, tintColor: '#FFF' },
  toastText: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  scrollContent: { paddingHorizontal: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, marginTop: 50 },
  backText: { color: '#012D2E', fontSize: 18, fontWeight: 'bold' },
  mainTitle: { fontSize: 28, fontWeight: '600', color: '#008E6D', marginTop: 10, marginLeft: 15 },
  welcomeSection: { alignItems: 'center', marginTop: 15, marginBottom: 30 },
  smileIconContainer: { width: 75, height: 75, backgroundColor: '#74C33C', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  smileIcon: { width: 45, height: 45, tintColor: '#FFF' },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#000', textAlign: 'center' },
  welcomeSubTitle: { fontSize: 12, color: '#000', marginTop: 8, textAlign: 'center' },
  inputSection: { marginTop: 11 },
  inputLabel: { fontSize: 17, fontWeight: 'bold', color: '#000', marginBottom: 10, marginLeft: 15 },
  inputWrapper: { flexDirection: 'row', backgroundColor: '#012D2E', borderRadius: 25, height: 50, alignItems: 'center', paddingHorizontal: 15 },
  textInput: { flex: 1, color: '#A2A2A2', fontSize: 14, paddingLeft: 10 },
  fieldIcon: { width: 20, height: 20, tintColor: '#8E8E8E' },
  eyeIcon: { width: 28, height: 28, marginRight: 5, tintColor: '#8E8E8E' },
  forgetPassButton: { alignSelf: 'flex-end', marginTop: 5, marginBottom: 25 },
  forgetPassText: { fontSize: 13, color: '#008E6D', fontWeight: 'bold' },
  signInButton: { backgroundColor: '#008E6D', borderRadius: 25, height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20, width: width * 0.9, alignSelf: 'center' },
  signInText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
  orSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  orText: { fontSize: 16, color: '#000000', marginHorizontal: 15, fontWeight: '400', padding: 12 },
  orLine: { flex: 1, height: 1.5, backgroundColor: '#CCC' },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 15 },
  socialButton: { width: 100, height: 70, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1.5, borderColor: '#CCC', justifyContent: 'center', alignItems: 'center' },
  socialIcon: { width: 22, height: 22 },
  registerSection: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 20 },
  registerSubTitle: { fontSize: 16, color: '#000' },
  registerLink: { fontSize: 16, color: '#008E6D', fontWeight: 'bold' },
});

export default VenueLoginScreen;