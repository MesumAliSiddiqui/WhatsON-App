import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const CustomFooter = ({ state, navigation }) => {
  const icons = {
    Discover: require('../../assets/icons/Home.png'),
    Map: require('../../assets/icons/PaperMap.png'),
    Search: require('../../assets/icons/Search Footer.png'),
    Profile: require('../../assets/icons/Customer.png'),
    Browse: require('../../assets/icons/PlusMath.png')
  };

  return (
    <View style={styles.footerContainer}>
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;

        const onPress = async () => {
          // CHECK FOR PROFILE AUTH
          if (route.name === 'Profile') {
            const token = await AsyncStorage.getItem('userToken');
            if (!token) {
              // Redirect to Login and tag it with 'Profile' for redirect-back
              navigation.navigate('Login', { redirectTo: 'Profile' });
              return;
            }
          }

          const event = navigation.emit({ type: 'tabPress', target: route.key });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity key={index} onPress={onPress} style={styles.navItem} activeOpacity={0.8}>
            <View style={[styles.iconCircle, isFocused && styles.activeIconCircle]}>
              <Image source={icons[route.name]} style={[styles.navIcon, { opacity: isFocused ? 1 : 0.7 }]} />
            </View>
            <Text style={[styles.navText, { fontWeight: isFocused ? 'bold' : '500', opacity: isFocused ? 1 : 0.8 }]}>
              {route.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  footerContainer: { flexDirection: 'row', backgroundColor: '#008E6D', height: 100, borderTopLeftRadius: 30, borderTopRightRadius: 30, position: 'absolute', bottom: 0, width: width, justifyContent: 'space-around', alignItems: 'center', paddingBottom: 15, elevation: 10 },
  navItem: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  iconCircle: { width: 45, height: 45, borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  activeIconCircle: { backgroundColor: '#000000', borderRadius: 30 },
  navIcon: { width: 22, height: 22, tintColor: '#fff' },
  navText: { color: '#FFF', fontSize: 11 },
});

export default CustomFooter;