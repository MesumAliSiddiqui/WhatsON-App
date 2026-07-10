import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  StatusBar,
  LayoutAnimation,
  Platform,
  UIManager
} from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const HelpSupportScreen = ({ navigation }) => {
  const [expandedSection, setExpandedSection] = useState('ContactUs');

  const toggleSection = (sectionName) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSection(expandedSection === sectionName ? null : sectionName);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation?.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.notificationCircle} onPress={() => navigation.navigate('Notifications')}>
          <Image source={require('../../assets/icons/Doorbell.png')} style={styles.bellIcon} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.mainTitle}>Help & Support</Text>
        <Text style={styles.subTitle}>How can we assist you today?</Text>

        {/* FAQs Section */}
        <View style={[styles.cardContainer, expandedSection === 'FAQs' && styles.expandedCard]}>
          <TouchableOpacity onPress={() => toggleSection('FAQs')} style={styles.cardHeader} activeOpacity={0.7}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconCircle}><Image source={require('../../assets/icons/book.png')} style={styles.innerIcon} /></View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.optionTitle}>FAQs</Text>
                <Text style={styles.optionSub}>Quick answers to common questions</Text>
              </View>
            </View>
            <Image 
              source={expandedSection === 'FAQs' ? require('../../assets/icons/Up.png') : require('../../assets/icons/Down.png')} 
              style={styles.arrowIcon} 
            />
          </TouchableOpacity>
          {expandedSection === 'FAQs' && (
            <View style={styles.expandedContent}>
              <View style={styles.contentDivider} />
              <View style={styles.faqItem}>
                <Text style={styles.bulletPointText}>• How do I reset my password?</Text>
                <Text style={styles.faqAnswerText}>Go to settings and click 'Security'.</Text>
              </View>
              <View style={styles.faqItem}>
                <Text style={styles.bulletPointText}>• Is my data safe?</Text>
                <Text style={styles.faqAnswerText}>Yes, we use industry-standard encryption.</Text>
              </View>
              <View style={styles.faqItem}>
                <Text style={styles.bulletPointText}>• How do I delete my account?</Text>
                <Text style={styles.faqAnswerText}>Contact support via the email below.</Text>
              </View>
            </View>
          )}
        </View>

        {/* Contact Us Section */}
        <View style={[styles.cardContainer, expandedSection === 'ContactUs' && styles.expandedCard]}>
          <TouchableOpacity onPress={() => toggleSection('ContactUs')} style={styles.cardHeader} activeOpacity={0.7}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.iconCircle}><Image source={require('../../assets/icons/mail.png')} style={styles.innerIcon} /></View>
              <View style={styles.headerTextContainer}>
                <Text style={styles.optionTitle}>Contact Us</Text>
                <Text style={styles.optionSub}>Reach out to our support team</Text>
              </View>
            </View>
            <Image 
              source={expandedSection === 'ContactUs' ? require('../../assets/icons/Up.png') : require('../../assets/icons/Down.png')} 
              style={styles.arrowIcon} 
            />
          </TouchableOpacity>
          {expandedSection === 'ContactUs' && (
            <View style={styles.expandedContent}>
              <View style={styles.contentDivider} />
              <View style={styles.contactItem}>
                <Text style={styles.infoLabelText}>Customer Support Hours:</Text>
                <Text style={styles.infoValueText}>Mon - Fri: 9:00 AM - 6:00 PM</Text>
              </View>
              <View style={styles.contactItem}>
                <Text style={styles.infoLabelText}>Response Time:</Text>
                <Text style={styles.infoValueText}>Usually within 24 hours.</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.emailCtaSection}>
          <TouchableOpacity><Text style={styles.emailCtaText}>Email: support@whatson.com</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, marginTop: 40 },
  backText: { color: '#001D1D', fontSize: 16, fontWeight: 'bold' },
  notificationCircle: { width: 40, height: 40, backgroundColor: '#008E6D', borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bellIcon: { width: 20, height: 20, tintColor: '#FFFFFF' },
  mainTitle: { fontSize: 28, fontWeight: 'bold', color: '#008E6D', marginTop: 10 },
  subTitle: { fontSize: 14, color: '#666666', marginTop: 5, marginBottom: 30 },
  cardContainer: { backgroundColor: '#FFFFFF', borderRadius: 15, marginBottom: 10, borderWidth: 1, borderColor: '#F0F0F0', overflow: 'hidden' },
  expandedCard: { borderColor: '#008E6D' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 18 },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconCircle: { width: 38, height: 38, backgroundColor: '#008E6D', borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  innerIcon: { width: 18, height: 18, tintColor: '#FFFFFF', resizeMode: 'contain' },
  headerTextContainer: { marginLeft: 15, flex: 1 },
  optionTitle: { fontSize: 14, fontWeight: 'bold', color: '#001D1D' },
  optionSub: { fontSize: 11, color: '#666', marginTop: 2 },
  arrowIcon: { width: 12, height: 12, tintColor: '#CCC' },
  expandedContent: { paddingHorizontal: 20, paddingBottom: 25 },
  contentDivider: { height: 1, backgroundColor: '#EEEEEE', marginBottom: 20 },
  faqItem: { marginBottom: 15 },
  bulletPointText: { fontSize: 13, color: '#333333' },
  faqAnswerText: { fontSize: 13, color: '#666666', paddingLeft: 12 },
  contactItem: { marginBottom: 15 },
  infoLabelText: { fontSize: 13, color: '#666666', marginBottom: 2 },
  infoValueText: { fontSize: 13, color: '#333333', fontWeight: '500' },
  emailCtaSection: { marginTop: 35, alignItems: 'center' },
  emailCtaText: { fontSize: 14, fontWeight: 'bold', color: '#008E6D', textDecorationLine: 'underline' },
});

export default HelpSupportScreen;