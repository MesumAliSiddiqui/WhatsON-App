import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  SafeAreaView, StatusBar, Dimensions, Image, ActivityIndicator, Animated
} from 'react-native';
import { OtpInput } from "react-native-otp-entry";
// --- REDUX SYSTEM ARCHITECTURE IMPORTS ---
import { useDispatch, useSelector } from 'react-redux';
import { requestPasswordResetOTP, verifyPasswordResetOTP, clearAuthError } from '../store/slices/authSlice.jsx';

const { width } = Dimensions.get('window');

const ForgotPasswordScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  
  // 1. Pull global authentication status blocks from global store
  const { loading } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1); 
  const [toastMsg, setToastMsg] = useState('');
  const [isError, setIsError] = useState(false);
  
  const slideAnim = useRef(new Animated.Value(-100)).current;

  // --- 2. NOTIFICATION ENGINE LOGIC ---
  const showToast = (message, type = 'success') => {
    setToastMsg(message);
    setIsError(type === 'error');
    
    // Slide Down Execution
    Animated.timing(slideAnim, {
      toValue: 60, 
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Reset slide view layout state after visibility delay
    setTimeout(() => {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, 3000);
  };

  // --- 3. DISPATCH LOGIC PIPELINES ---
  const handleSendOTP = async () => {
    if (!email) {
      showToast('Please enter your email address', 'error');
      return;
    }

    const targetEmail = email.toLowerCase().trim();
    
    // Dispatch core request action to store pipeline
    const resultAction = await dispatch(requestPasswordResetOTP(targetEmail));
    
    if (requestPasswordResetOTP.fulfilled.match(resultAction)) {
      showToast('OTP code sent to your email container!');
      setStep(2);
    } else {
      showToast(resultAction.payload || 'Failed to submit code request.', 'error');
    }
  };

  const handleVerifyOTP = async (code) => {
    const targetEmail = email.toLowerCase().trim();

    // Dispatch passcode match execution up to core Redux thunk
    const resultAction = await dispatch(verifyPasswordResetOTP({ email: targetEmail, otp: code }));
    
    if (verifyPasswordResetOTP.fulfilled.match(resultAction)) {
      showToast('Identity Verified completely!');
      dispatch(clearAuthError());
      setTimeout(() => navigation.navigate('Reset', { email: targetEmail }), 1000);
    } else {
      showToast(resultAction.payload || 'Incorrect activation code verification.', 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

      {/* STYLED SLIDE OVERLAY NOTIFICATION */}
      <Animated.View 
        style={[
          styles.toastContainer, 
          { backgroundColor: isError ? '#FF5252' : '#008E6D' },
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        <View style={styles.toastContent}>
          <Image 
            source={isError ? require('../../assets/icons/cross.png') : require('../../assets/icons/Sparkles.png')} 
            style={styles.toastIcon} 
          />
          <Text style={styles.toastText}>{toastMsg}</Text>
        </View>
      </Animated.View>
      
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => {
          dispatch(clearAuthError());
          step === 1 ? navigation.goBack() : setStep(1);
        }}
      >
        <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.title}>{step === 1 ? "Forgot Password?" : "Verify Identity"}</Text>
        <Text style={styles.subtitle}>
          {step === 1 
            ? "Enter your email. We'll send a 6-digit code to reset your password." 
            : `Please enter the code sent to ${email}`}
        </Text>

        {step === 1 ? (
          <View>
            <View style={styles.inputWrapper}>
              <Image source={require('../../assets/icons/mail.png')} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="example@mail.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={handleSendOTP} disabled={loading}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Send Code</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.otpContainer}>
            <OtpInput
              numberOfDigits={6}
              focusColor="#008E6D"
              onFilled={(text) => handleVerifyOTP(text)}
              theme={{
                pinCodeContainerStyle: styles.otpBox,
                pinCodeTextStyle: styles.otpText,
                focusedPinCodeContainerStyle: styles.otpBoxActive,
              }}
            />
            <TouchableOpacity style={styles.resendButton} onPress={handleSendOTP} disabled={loading}>
              <Text style={styles.resendText}>
                Didn't get a code? <Text style={{color: '#008E6D', fontWeight: 'bold'}}>Resend</Text>
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  toastContainer: { 
    position: 'absolute', top: 0, left: 20, right: 20, 
    borderRadius: 25, paddingVertical: 15, paddingHorizontal: 20, 
    zIndex: 9999, elevation: 10
  },
  toastContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  toastIcon: { width: 18, height: 18, marginRight: 10, tintColor: '#FFF' },
  toastText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  backButton: { marginTop: 60, marginLeft: 20 },
  backIcon: { width: 24, height: 24, tintColor: '#012D2E' },
  content: { flex: 1, paddingHorizontal: 30, paddingTop: 50},
  title: { fontSize: 32, fontWeight: 'bold', color: '#008E6D', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#012D2E', marginBottom: 40, lineHeight: 22 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#012D2E',
    borderRadius: 15, paddingHorizontal: 15, height: 60, marginBottom: 25
  },
  inputIcon: { width: 20, height: 20, tintColor: '#008E6D', marginRight: 12 },
  input: { flex: 1, color: '#FFF', fontSize: 16 },
  primaryButton: {
    backgroundColor: '#008E6D', height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center',
    elevation: 8
  },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  otpBox: {
    backgroundColor: '#012D2E', borderBottomWidth: 2, borderBottomColor: '#012D2E', width: width * 0.12, height: 55, borderRadius: 8
  },
  otpBoxActive: { borderBottomColor: '#008E6D', borderBottomWidth: 3 },
  otpText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  resendButton: { marginTop: 30, alignSelf: 'center' },
  resendText: { color: '#012D2E', fontSize: 14 }
});

export default ForgotPasswordScreen;