import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  ActivityIndicator,
  Dimensions,
  Animated
} from 'react-native';

const { width } = Dimensions.get('window');

const ResetPasswordScreen = ({ route, navigation }) => {
  // --- 1. HOOKS ---
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const [toastMsg, setToastMsg] = useState('');

  const email = route?.params?.email || '';

  // --- 2. TOAST ANIMATION ---
  const showToast = (message) => {
    setToastMsg(message);
    Animated.sequence([
      Animated.timing(slideAnim, { toValue: 60, duration: 500, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(slideAnim, { toValue: -100, duration: 500, useNativeDriver: true }),
    ]).start();
  };

  // --- 3. HANDLER FUNCTIONS ---
  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      showToast('Please fill in all fields.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      // FIX: Changed IP to 192.168.100.228 to match your current server status
      const response = await fetch('http://192.168.100.228:3000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // FIX: Changed key from 'newPassword' to 'password' to match backend expectation
        body: JSON.stringify({ email, password: newPassword }),
      });

      const result = await response.json();

      if (response.ok) {
        showToast('Password Updated Successfully!');
        setTimeout(() => {
          navigation.navigate('Login');
        }, 2000);
      } else {
        showToast(result.message || 'Could not reset password.');
      }
    } catch (error) {
      // This was triggering because of the wrong IP address
      showToast('Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  // --- 4. RENDER ---
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <Animated.View style={[styles.toastContainer, { transform: [{ translateY: slideAnim }] }]}>
         <View style={styles.toastContent}>
            <Image source={require('../../assets/icons/Sparkles.png')} style={styles.toastIcon} />
            <Text style={styles.toastText}>{toastMsg}</Text>
         </View>
      </Animated.View>

      <View style={styles.content}>
        <View style={styles.headerText}>
          <Text style={styles.title}>New Password</Text>
          <Text style={styles.subtitle}>Set a strong password for {email}</Text>
        </View>

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="New Password"
              placeholderTextColor="#999"
              secureTextEntry={!showPassword}
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIconContainer}>
              <Image 
                source={showPassword ? require('../../assets/icons/Eye.png') : require('../../assets/icons/closed-eyes.png')} 
                style={styles.eyeIcon} 
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Confirm New Password"
              placeholderTextColor="#999"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)} style={styles.eyeIconContainer}>
              <Image 
                source={showConfirmPassword ? require('../../assets/icons/Eye.png') : require('../../assets/icons/closed-eyes.png')} 
                style={styles.eyeIcon} 
              />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={handleReset} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>Reset Password</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  toastContainer: { 
    position: 'absolute', top: 0, left: 20, right: 20, 
    backgroundColor: '#008E6D', borderRadius: 25, 
    paddingVertical: 15, paddingHorizontal: 20, 
    zIndex: 1000, elevation: 10
  },
  toastContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  toastIcon: { width: 18, height: 18, marginRight: 10, tintColor: '#FFF' },
  toastText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 100},
  headerText: { marginBottom: 30 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#008E6D', marginBottom: 10 },
  subtitle: { fontSize: 15, color: '#012D2E' },
  inputContainer: { marginBottom: 20 },
  inputWrapper: {
    backgroundColor: '#012D2E', borderRadius: 15, height: 60,
    paddingHorizontal: 15, marginBottom: 20, flexDirection: 'row', alignItems: 'center',
  },
  input: { flex: 1, color: '#FFF', fontSize: 16 },
  eyeIcon: { width: 22, height: 22, tintColor: '#008E6D' },
  primaryButton: {
    backgroundColor: '#008E6D', height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center', marginTop: 10,
  },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});

export default ResetPasswordScreen;