import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ImageBackground, 
  TouchableOpacity, 
  SafeAreaView, 
  Image,
  Dimensions,
  ScrollView,
  StatusBar
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  // 1. ALL HOOKS MUST BE FIRST
  const [step, setStep] = useState(0);
  const scrollRef = useRef(null);

  // 2. DATA AND FUNCTIONS NEXT
  const onboardingData = [
    {
      title: "What's On",
      subtitle: "Your night out, sorted",
      description: "Discover what's happening around you: live music, comedy, events, nightlife & more.",
      image: require('../../assets/images/image9.png'), 
      icon: require('../../assets/icons/Sparkles.png'), 
    },
    {
      title: "Find What's Nearby",
      subtitle: "Events at your fingertips.",
      description: "Explore bars, venues and events near you with our location-based discovery.",
      image: require('../../assets/images/image10.png'),
      icon: require('../../assets/icons/Map-Pin.png'),
    },
    {
      title: "Plan Your Night",
      subtitle: "Never miss a thing.",
      description: "From pub quizzes to DJ sets—find the perfect way to spend your evening.",
      image: require('../../assets/images/image11.png'),
      icon: require('../../assets/icons/DND.png'),
    }
  ];

  const handleNext = () => {
    if (step < 3) {
      const nextStep = step + 1;
      setStep(nextStep);
      if (nextStep > 1) {
        scrollRef.current?.scrollTo({ x: (nextStep - 1) * width, animated: true });
      }
    } else {
      navigation.replace('Main');
    }
  };

  // 3. EFFECT FOR AUTOMATIC TRANSITION
  useEffect(() => {
    let timer;
    if (step === 0) {
      timer = setTimeout(() => {
        handleNext();
      }, 2500);
    }
    return () => clearTimeout(timer);
  }, [step]);

  const handleScroll = (event) => {
    const scrollOffset = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(scrollOffset / width);
    setStep(currentIndex + 1);
  };

  // 4. SINGLE RETURN STATEMENT (No 'if' returns allowed)
  return (
    <View style={styles.mainContainer}>
      <StatusBar 
        barStyle={step === 0 ? "light-content" : "dark-content"} 
        backgroundColor="transparent" 
        translucent 
      />

      {/* Layer 1: Onboarding Content (Always here) */}
      <View style={styles.containerWhite}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          bounces={false}
          scrollEventThrottle={16}
        >
          {onboardingData.map((slide, index) => (
            <View key={index} style={styles.slideWrapper}>
              <ImageBackground source={slide.image} style={styles.topImage}>
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.8)', '#FFFFFF']}
                  style={styles.gradientOverlay}
                />
                <SafeAreaView style={styles.topControls}>
                  <TouchableOpacity 
                    style={styles.backButtonCircle} 
                    onPress={() => step > 1 && setStep(step - 1)}
                  >
                     <Image source={require('../../assets/icons/Back.png')} style={styles.backIcon} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.replace('Main')}>
                    <Text style={styles.skipText}>Skip</Text>
                  </TouchableOpacity>
                </SafeAreaView>
              </ImageBackground>

              <View style={styles.contentArea}>
                <View style={styles.greenIconBox}> 
                  <Image source={slide.icon} style={styles.innerIcon} resizeMode="contain" />
                </View> 
                <Text style={styles.title}>{slide.title}</Text>
                <Text style={styles.subtitle}>{slide.subtitle}</Text>
                <Text style={styles.description}>{slide.description}</Text>
              </View>
            </View>
          ))}
          </ScrollView>

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={[styles.dot, step === i && styles.activeDot]} />
            ))}
          </View>
          <TouchableOpacity style={styles.nextCircle} onPress={handleNext}>
            <Image source={require('../../assets/icons/Right-Arrow.png')} style={styles.arrowIcon} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Layer 2: Branding Overlay (Visible only at step 0) */}
      {step === 0 && (
        <View style={styles.fullBrandingOverlay}>
          <Image 
            source={require('../../assets/icons/Splashlogo.png')}
            style={styles.fullLogoImage} 
            resizeMode="contain"
            />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  fullBrandingOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    backgroundColor: '#008E6D', 
    justifyContent: 'center', 
    alignItems: 'center',
    zIndex: 999 
  },
  fullLogoImage: { width: width * 0.7, height: 150 },

  // Onboarding Layout
  containerWhite: { flex: 1, backgroundColor: '#FFF' },
  slideWrapper: { width: width, flex: 1 },
  topImage: { height: height * 0.5, width: width },
  gradientOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
  topControls: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 40 },
  backButtonCircle: { width: 35, height: 35, backgroundColor: '#FFF', borderRadius: 18, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  backIcon: { width: 20, height: 20, tintColor: '#000' },
  skipText: { color: '#666', fontSize: 16, fontWeight: 'bold' },
  contentArea: { flex: 1, paddingHorizontal: 30, paddingTop: 20 },
  greenIconBox: { width: 42, height: 42, backgroundColor: '#74C33C', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  innerIcon: { width: 24, height: 24, tintColor: '#FFF' },
  title: { fontSize: 38, fontWeight: 'bold', color: '#000', marginBottom: 5 },
  subtitle: { fontSize: 20, fontWeight: '700', color: '#008E6D', marginBottom: 15 },
  description: { fontSize: 16, lineHeight: 24, color: '#666', marginBottom: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'absolute', bottom: 40, left: 30, right: 30, marginTop: 10 },
  pagination: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DDD', marginRight: 8 },
  activeDot: { width: 26, height: 6, borderRadius: 3, backgroundColor: '#008E6D' },
  nextCircle: { width: 55, height: 55, borderRadius: 28, backgroundColor: '#008E6D', justifyContent: 'center', alignItems: 'center' },
  arrowIcon: { width: 22, height: 22, tintColor: '#FFF' }
});

export default SplashScreen;