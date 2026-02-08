import React from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.midnightLight, Colors.midnight, Colors.midnightDeep]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.header, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Pressable
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={22} color={Colors.cream} />
        </Pressable>
        <Text style={styles.headerTitle}>About</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: insets.bottom + webBottomInset + 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(600)} style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons name="shield-key" size={36} color={Colors.gold} />
          </View>
          <Text style={styles.brandName}>Vaulted</Text>
          <View style={styles.tagBadge}>
            <Text style={styles.tagText}>THE INNER CIRCLE</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.missionCard}>
          <LinearGradient
            colors={[Colors.midnightCard, Colors.midnightDeep]}
            style={styles.missionGradient}
          >
            <View style={styles.missionIconRow}>
              <Ionicons name="diamond" size={16} color={Colors.gold} />
              <Text style={styles.missionLabel}>OUR MISSION</Text>
            </View>
            <Text style={styles.missionText}>
              Vaulted is a private marketplace for hyper-specific human intelligence. We believe the most valuable information lives in the minds of experts who have actually done the work. Our mission is to provide a secure, high-status platform where that intelligence can be exchanged, protected, and applied to change lives. Welcome to the inner circle.
            </Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(500)} style={styles.valuesGrid}>
          <View style={styles.valueCard}>
            <Ionicons name="shield-checkmark" size={22} color={Colors.gold} />
            <Text style={styles.valueTitle}>Verified Experts</Text>
            <Text style={styles.valueDesc}>Every creator is vetted for real-world experience</Text>
          </View>
          <View style={styles.valueCard}>
            <Ionicons name="lock-closed" size={22} color={Colors.gold} />
            <Text style={styles.valueTitle}>Biometric Security</Text>
            <Text style={styles.valueDesc}>FaceID protection for your intelligence vault</Text>
          </View>
          <View style={styles.valueCard}>
            <MaterialCommunityIcons name="shield-key" size={22} color={Colors.gold} />
            <Text style={styles.valueTitle}>Creator Protection</Text>
            <Text style={styles.valueDesc}>Anti-theft system with Digital Cloak technology</Text>
          </View>
          <View style={styles.valueCard}>
            <Ionicons name="diamond" size={22} color={Colors.gold} />
            <Text style={styles.valueTitle}>Premium Intelligence</Text>
            <Text style={styles.valueDesc}>Insights you cannot find on search engines</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(600).duration(500)} style={styles.footerSection}>
          <View style={styles.divider} />
          <Text style={styles.founderText}>Founded by Jaskaur</Text>
          <Text style={styles.version}>Version 1.0.0</Text>
          <Text style={styles.copyright}>Made with precision and purpose</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: Colors.cream,
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
  },
  logoSection: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.goldMuted,
    borderWidth: 2,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    color: Colors.cream,
    fontSize: 32,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  tagBadge: {
    backgroundColor: Colors.goldMuted,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  tagText: {
    color: Colors.gold,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  missionCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    marginBottom: 24,
  },
  missionGradient: {
    padding: 24,
    gap: 16,
  },
  missionIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  missionLabel: {
    color: Colors.gold,
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  missionText: {
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
  },
  valuesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  valueCard: {
    width: '47%',
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  valueTitle: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  valueDesc: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
  footerSection: {
    alignItems: 'center',
    paddingTop: 32,
    gap: 8,
  },
  divider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.goldBorder,
    borderRadius: 1,
    marginBottom: 12,
  },
  version: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  founderText: {
    color: Colors.gold,
    fontSize: 13,
    fontFamily: 'PlayfairDisplay_700Bold',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  copyright: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
