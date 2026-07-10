import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  TextInput,
  Dimensions,
  StatusBar,
  Alert
} from 'react-native';

const { width } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleEmailChange = (text) => {
    setEmail(text);
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (text.length > 0 && !gmailRegex.test(text)) {
      setEmailError('Please enter a valid @gmail.com address');
    } else {
      setEmailError('');
    }
  };

  const handleRegister = async () => {
    if (!fullName || !userName || !email || !password) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }
    if (emailError || !email.endsWith('@gmail.com')) {
      Alert.alert("Security Check", "Only @gmail.com addresses are permitted for registration.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://192.168.100.228:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          userName: userName.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password,
          shouldSendEmail: true // Flag for backend to trigger welcome email
        }),
      });

      const result = await response.json();
      if (response.ok) {
        Alert.alert("Account Created", "Check your email for confirmation!", [{ text: "Login Now", onPress: () => navigation.navigate('Login') }]);
      } else {
        Alert.alert("Registration Failed", result.message || "Something went wrong");
      }
    } catch (error) {
      Alert.alert("Network Error", "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Register Your Account</Text>

        <View style={styles.welcomeSection}>
          <View style={styles.smileIconContainer}>
            <Image source={require('../../assets/images/image23.png')} style={styles.Logo} resizeMode="contain" />
          </View>
          <Text style={styles.welcomeTitle}>Join What's On</Text>
          <Text style={styles.welcomeSubTitle}>Join the fashion community today</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Full name</Text>
          <View style={styles.inputWrapper}>
            <Image source={require('../../assets/icons/Profile.png')} style={styles.fieldIcon} />
            <TextInput value={fullName} onChangeText={setFullName} style={styles.textInput} placeholder="Your full name" placeholderTextColor="#999" />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Username</Text>
          <View style={styles.inputWrapper}>
            <Image source={require('../../assets/icons/Map-Pin.png')} style={styles.fieldIcon} />
            <TextInput value={userName} onChangeText={setUserName} style={styles.textInput} placeholder="Unique username" placeholderTextColor="#999" autoCapitalize="none" />
          </View>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Gmail Address</Text>
          <View style={[styles.inputWrapper, emailError ? { borderColor: '#FF4D4D', borderWidth: 1 } : null]}>
            <Image source={require('../../assets/icons/mail.png')} style={styles.fieldIcon} />
            <TextInput value={email} onChangeText={handleEmailChange} style={styles.textInput} placeholder="venue@gmail.com" placeholderTextColor="#999" keyboardType="email-address" autoCapitalize="none" />
          </View>
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Password</Text>
          <View style={styles.inputWrapper}>
            <Image source={require('../../assets/icons/padlock.png')} style={styles.fieldIcon} />
            <TextInput value={password} onChangeText={setPassword} style={styles.textInput} secureTextEntry={!showPassword} placeholder="************" placeholderTextColor="#999" />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Image source={require('../../assets/icons/Eye.png')} style={[styles.eyeIcon, { opacity: showPassword ? 0.9 : 0.4 }]} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={[styles.LogInButton, { opacity: loading ? 0.7 : 1 }]} onPress={handleRegister} disabled={loading}>
          <Text style={styles.LogInText}>{loading ? 'Creating Account...' : 'Create Account'}</Text>
        </TouchableOpacity>

        <View style={styles.orSection}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>Or Continue With</Text>
          <View style={styles.orLine} />
        </View>

        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert("Coming Soon")}>
            <Image source={require('../../assets/icons/Google.png')} style={styles.socialIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert("Coming Soon")}>
            <Image source={require('../../assets/icons/Apple.png')} style={styles.socialIcon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton} onPress={() => Alert.alert("Coming Soon")}>
            <Image source={require('../../assets/icons/Facebook.png')} style={styles.socialIcon} resizeMode="contain" />
          </TouchableOpacity>
        </View>

        <View style={styles.registerSection}>
          <Text style={styles.registerSubTitle}>Already have an account?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.registerLink}>Log In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF'},
  scrollContent: { paddingHorizontal: 20, paddingBottom: 0 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 0, paddingBottom: 0, marginLeft: 15, marginTop: 50 },
  backText: { color: '#003D3D', fontSize: 16, fontWeight: 'bold' },
  settingsCircle: { width: 42, height: 42, backgroundColor: '#008E6D', borderRadius: 21, justifyContent: 'center', alignItems: 'center' },
  settingsIcon: { width: 22, height: 22 },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#008E6D', marginTop: 1, marginLeft: 15 },
  welcomeSection: { alignItems: 'center', marginTop: 5, height: 150 },
  smileIconContainer: { width: 75, height: 75, backgroundColor: '#74C33C', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 0 },
  Logo: { width: 40, height: 40 },
  welcomeTitle: { fontSize: 24, fontWeight: 'bold', color: '#000000', textAlign: 'center' },
  welcomeSubTitle: { fontSize: 14, color: '#000', textAlign: 'center', marginTop: 8, width: 350 },
  inputSection: {marginTop: 11, alignContent: 'center' },
  inputLabel: { fontSize: 15, fontWeight: 'bold', color: '#000', marginBottom: 10, marginLeft: 15 },
  inputWrapper: { flexDirection: 'row', backgroundColor: '#002D2E', borderRadius: 25, height: 50, alignItems: 'center', paddingHorizontal: 15 },
  textInput: { flex: 1, color: '#FFFFFF', fontSize: 14, paddingLeft: 10, alignItems: 'center' },
  fieldIcon: { width: 20, height: 20, tintColor: '#A2A2A2' },
  eyeIcon: { width: 30, height: 30, marginRight: 5, tintColor: '#A2A2A2' },
  LogInButton: { backgroundColor: '#00976A', marginLeft: 0, borderRadius: 25, height: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 20, width: width * 0.9, alignSelf: 'center', marginTop: 30 },
  LogInText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  orSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  orText: { fontSize: 14, color: '#000000', marginHorizontal: 15, fontWeight: 'bold' },
  orLine: { flex: 1, height: 1.5, backgroundColor: '#A2A2A2' },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 15 },
  socialButton: { width: 100, height: 70, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1.5, borderColor: '#CCC', justifyContent: 'center', alignItems: 'center' },
  socialIcon: { width: 22, height: 22 },
  registerSection: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 20, marginBottom: 0 },
  registerSubTitle: { fontSize: 16, color: '#000' },
  registerLink: { fontSize: 16, color: '#008E6D', fontWeight: 'bold' },
  errorText: { color: '#FF4D4D', fontSize: 12, marginLeft: 15, marginTop: 5, fontWeight: '500' }
});

export default RegisterScreen;