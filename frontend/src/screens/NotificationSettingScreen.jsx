import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  Switch, 
  Image,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NotificationSetting = ({ navigation }) => {
  const [isEventAlertEnabled, setIsEventAlertEnabled] = useState(true);
  const [isPromoEnabled, setIsPromoEnabled] = useState(false);
  const [isSMSEnabled, setIsSMSEnabled] = useState(true);
  const [isUpdatesEnabled, setIsUpdatesEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://192.168.100.228:3000';

  useEffect(() => {
    fetchSettings();
  }, []);

  const getStoredUserName = async () => {
    try {
      // Robust check for user identity
      const userData = await AsyncStorage.getItem('userData');
      const directUserName = await AsyncStorage.getItem('userName');
      
      if (userData) {
        const parsed = JSON.parse(userData);
        // Handle both {userName: "..."} and just "userName" string
        return (typeof parsed === 'object' ? parsed.userName : parsed)?.trim();
      }
      return directUserName?.trim();
    } catch (e) {
      return null;
    }
  };

  const fetchSettings = async () => {
    try {
      const userName = await getStoredUserName();
      
      if (userName) {
        const response = await fetch(`${API_URL}/api/user/notifications/${userName}`);
        const result = await response.json();

        if (result.status === 'Success' && result.data) {
          setIsEventAlertEnabled(result.data.push);
          setIsPromoEnabled(result.data.email);
          setIsSMSEnabled(result.data.sms);
          setIsUpdatesEnabled(result.data.updates);
        }
      } else {
        console.warn("No userName found in storage");
      }
    } catch (error) {
      console.error("Fetch Settings Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      const userName = await getStoredUserName();
      if (!userName) {
        Alert.alert("Error", "User identity not found. Please log in again.");
        return;
      }

      const settings = {
        push: isEventAlertEnabled,
        email: isPromoEnabled,
        sms: isSMSEnabled,
        updates: isUpdatesEnabled
      };

      const response = await fetch(`${API_URL}/api/user/notifications/update`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, settings })
      });

      const result = await response.json();
      if (result.status === 'Success') {
        Alert.alert("Success", "Notification preferences saved!");
      } else {
        Alert.alert("Error", result.message || "Failed to update settings");
      }
    } catch (error) {
      console.error("Save Error:", error);
      Alert.alert("Error", "Could not connect to server.");
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#74C33C" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
          <Image 
            source={require('../../assets/icons/Back.png')} 
            style={styles.backIcon} 
          />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.settingCard}>
          <View style={styles.row}>
            <View style={styles.textColumn}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
            </View>
            <Switch 
              trackColor={{ false: "#444", true: "#74C33C" }}
              thumbColor={isEventAlertEnabled ? "#FFFFFF" : "#f4f3f4"}
              onValueChange={(val) => setIsEventAlertEnabled(val)}
              value={isEventAlertEnabled}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.textColumn}>
              <Text style={styles.settingTitle}>Email Notifications</Text>
            </View>
            <Switch 
              trackColor={{ false: "#444", true: "#74C33C" }}
              thumbColor={isPromoEnabled ? "#FFFFFF" : "#f4f3f4"}
              onValueChange={(val) => setIsPromoEnabled(val)}
              value={isPromoEnabled}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.textColumn}>
              <Text style={styles.settingTitle}>SMS Alerts</Text>
            </View>
            <Switch 
              trackColor={{ false: "#444", true: "#74C33C" }}
              thumbColor={isSMSEnabled ? "#FFFFFF" : "#f4f3f4"}
              onValueChange={(val) => setIsSMSEnabled(val)}
              value={isSMSEnabled}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <View style={styles.textColumn}>
              <Text style={styles.settingTitle}>Events Updates</Text>
            </View>
            <Switch 
              trackColor={{ false: "#444", true: "#74C33C" }}
              thumbColor={isUpdatesEnabled ? "#FFFFFF" : "#f4f3f4"}
              onValueChange={(val) => setIsUpdatesEnabled(val)}
              value={isUpdatesEnabled}
            />
          </View>
        </View>

        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={saveSettings}
        >
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 15, marginTop: 40 
  },
  backButton: { flexDirection: 'row', alignItems: 'center' },
  backIcon: { width: 14, height: 14, tintColor: '#008E6D' },
  backText: { marginLeft: 5, color: '#001D1D', fontWeight: 'bold', fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#001D1D' },
  content: { padding: 20 },
  settingCard: { 
    backgroundColor: '#e1e1e1', 
    borderRadius: 20, 
    padding: 20,
    elevation: 4,
    shadowColor: '#001D1D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  textColumn: { flex: 1, paddingRight: 10 },
  settingTitle: { color: '#001D1D', fontWeight: 'bold', fontSize: 16 },
  divider: { 
    height: 1, 
    backgroundColor: '#001D1D', 
    marginVertical: 18 
  },
  saveButton: { 
    backgroundColor: '#74C33C', 
    height: 50, 
    borderRadius: 25, 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 30 
  },
  saveButtonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 }
});

export default NotificationSetting;