import React from 'react';
import {
  StyleSheet, View, Text, ScrollView, Pressable, Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';

interface SectionProps {
  icon: React.ReactNode;
  title: string;
  body: string;
  index: number;
}

function Section({ icon, title, body, index }: SectionProps) {
  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 60).duration(400)}>
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconWrap}>{icon}</View>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <Text style={styles.sectionBody}>{body}</Text>
      </View>
    </Animated.View>
  );
}

const SECTIONS: Omit<SectionProps, 'index'>[] = [
  {
    icon: <MaterialCommunityIcons name="percent-circle-outline" size={18} color={Colors.gold} />,
    title: 'Platform Commission',
    body: 'By using Vaulted, Creators agree that the platform shall retain a 20% commission on the gross sale price of every Playbook sold. This commission covers platform maintenance, discovery features, and payment processing.',
  },
  {
    icon: <MaterialCommunityIcons name="circle-multiple" size={18} color={Colors.gold} />,
    title: 'Gold Credits & Currency',
    body: 'All transactions are conducted in "Gold Credits," the official in-app currency. Exchange rates are set at the platform\'s discretion and may be updated periodically to reflect market conditions.',
  },
  {
    icon: <Ionicons name="star" size={18} color={Colors.gold} />,
    title: 'Featured Listings',
    body: 'Creators may opt for Featured Listings at a flat fee of $10.00 per week to increase visibility. Featured placement is subject to availability and does not guarantee specific sales outcomes.',
  },
  {
    icon: <Ionicons name="diamond" size={18} color={Colors.gold} />,
    title: 'Executive Membership',
    body: 'Users may subscribe to an Executive Membership for $19.99 per month, granting them 5 Playbook unlocks per billing cycle. Revenue from membership unlocks is distributed to creators minus the 20% platform fee.',
  },
  {
    icon: <Feather name="shield" size={18} color={Colors.gold} />,
    title: 'Content & IP Warranties',
    body: 'Creators warrant that all uploaded content is original, does not infringe on third-party intellectual property, and remains their sole responsibility regarding accuracy, safety, and legal compliance.',
  },
  {
    icon: <Ionicons name="card" size={18} color={Colors.gold} />,
    title: 'Creator Payouts',
    body: 'Payouts to creators are processed via Stripe Connect once a minimum threshold is met. Payout schedules and thresholds are detailed in the Creator Dashboard and may be adjusted with prior notice.',
  },
  {
    icon: <Ionicons name="lock-closed" size={18} color={Colors.gold} />,
    title: 'Refund Policy',
    body: 'Due to the digital nature of the content, all sales are final once a Playbook is unlocked, and no refunds will be issued. Users are encouraged to review the preview content before purchasing.',
  },
];

export default function TermsScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + webTopInset + 12, paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 34 : 20) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.nav}>
          <Pressable
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.cream} />
          </Pressable>
        </View>

        <Animated.View entering={FadeIn.duration(500)} style={styles.heroSection}>
          <LinearGradient
            colors={[Colors.goldMuted, 'rgba(212,175,55,0.03)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBg}
          >
            <View style={styles.heroIconWrap}>
              <MaterialCommunityIcons name="file-document-outline" size={32} color={Colors.gold} />
            </View>
            <Text style={styles.heroTitle}>Terms of Service</Text>
            <Text style={styles.heroSubtitle}>Revenue Agreement</Text>
            <View style={styles.heroDivider} />
            <Text style={styles.heroDate}>Effective Date: February 2026</Text>
          </LinearGradient>
        </Animated.View>

        {SECTIONS.map((section, index) => (
          <Section key={section.title} {...section} index={index} />
        ))}

        <Animated.View entering={FadeInDown.delay(600).duration(400)}>
          <View style={styles.footerCard}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.creamDim} />
            <Text style={styles.footerText}>
              By continuing to use Vaulted, you acknowledge that you have read, understood, and agree to be bound by these terms.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnight,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  nav: {
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.whiteAlpha,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSection: {
    marginBottom: 24,
  },
  heroBg: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroTitle: {
    color: Colors.cream,
    fontSize: 24,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
  },
  heroSubtitle: {
    color: Colors.gold,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 4,
  },
  heroDivider: {
    width: 40,
    height: 1,
    backgroundColor: Colors.goldBorder,
    marginVertical: 14,
  },
  heroDate: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  section: {
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  sectionIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },
  sectionBody: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.whiteAlpha,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  footerText: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
    flex: 1,
  },
});
