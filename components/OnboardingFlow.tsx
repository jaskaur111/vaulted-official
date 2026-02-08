import React, { useState, useRef, useCallback } from 'react';
import {
  StyleSheet, View, Text, Pressable, Dimensions, Platform,
  FlatList, ViewToken,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  FadeIn, FadeInDown, FadeInUp,
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  interpolate, Extrapolation,
} from 'react-native-reanimated';
import Colors from '@/constants/colors';

const { width, height } = Dimensions.get('window');

interface OnboardingFlowProps {
  onComplete: () => void;
}

interface SlideData {
  id: string;
  title: string;
  subtitle: string;
  gradientColors: [string, string, string];
}

const SLIDES: SlideData[] = [
  {
    id: '1',
    title: 'The Intelligence\nExchange',
    subtitle: 'Vaulted is a private marketplace for hyper-specific human intelligence you can\'t find on search engines.',
    gradientColors: ['#2A1A14', '#1A0F0B', '#0D0705'],
  },
  {
    id: '2',
    title: 'Biometric\nSecurity',
    subtitle: 'Your purchases are secured by FaceID and stored in a private Digital Safety Deposit Box.',
    gradientColors: ['#1B1510', '#1A0F0B', '#0D0705'],
  },
  {
    id: '3',
    title: 'Expert-Led\nBlueprints',
    subtitle: 'Premium playbooks written by verified professionals who have actually done the work.',
    gradientColors: ['#1A1510', '#1A0F0B', '#0D0705'],
  },
];

function VaultDoorAnimation() {
  const doorRotation = useSharedValue(0);
  const glowOpacity = useSharedValue(0.3);

  React.useEffect(() => {
    doorRotation.value = withSpring(1, { damping: 8, stiffness: 40 });
    glowOpacity.value = withTiming(1, { duration: 2000 });
  }, []);

  const doorStyle = useAnimatedStyle(() => ({
    transform: [{ rotateY: `${interpolate(doorRotation.value, [0, 1], [-90, 0], Extrapolation.CLAMP)}deg` }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  return (
    <View style={vaultStyles.container}>
      <Animated.View style={[vaultStyles.glowRing, glowStyle]}>
        <LinearGradient
          colors={['rgba(212, 175, 55, 0.3)', 'rgba(212, 175, 55, 0)', 'rgba(212, 175, 55, 0.3)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={vaultStyles.glowGradient}
        />
      </Animated.View>
      <Animated.View style={[vaultStyles.doorFrame, doorStyle]}>
        <LinearGradient
          colors={['#3D2E1E', '#2A1A14', '#1A0F0B']}
          style={vaultStyles.door}
        >
          <View style={vaultStyles.doorHandle}>
            <View style={vaultStyles.handleOuter}>
              <View style={vaultStyles.handleInner}>
                <Ionicons name="lock-closed" size={24} color={Colors.gold} />
              </View>
            </View>
          </View>
          <View style={vaultStyles.doorBolts}>
            {[0, 1, 2].map(i => (
              <View key={i} style={vaultStyles.bolt} />
            ))}
          </View>
          <View style={vaultStyles.doorHinges}>
            {[0, 1, 2].map(i => (
              <View key={i} style={vaultStyles.hinge} />
            ))}
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const vaultStyles = StyleSheet.create({
  container: {
    width: 180,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
    width: 220,
    height: 260,
    borderRadius: 20,
  },
  glowGradient: {
    flex: 1,
    borderRadius: 20,
  },
  doorFrame: {
    width: 160,
    height: 200,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: Colors.gold,
    overflow: 'hidden',
  },
  door: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doorHandle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  handleOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doorBolts: {
    position: 'absolute',
    right: 8,
    top: 30,
    gap: 24,
  },
  bolt: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.gold,
  },
  doorHinges: {
    position: 'absolute',
    left: 8,
    top: 20,
    gap: 40,
  },
  hinge: {
    width: 6,
    height: 20,
    borderRadius: 3,
    backgroundColor: Colors.goldDim,
  },
});

function SlideContent({ item, index }: { item: SlideData; index: number }) {
  return (
    <View style={[styles.slide, { width }]}>
      <LinearGradient
        colors={item.gradientColors}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.slideContent}>
        {index === 0 && (
          <Animated.View entering={FadeIn.delay(300).duration(800)} style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="shield-key" size={40} color={Colors.gold} />
            </View>
          </Animated.View>
        )}
        {index === 1 && (
          <Animated.View entering={FadeIn.delay(300).duration(800)}>
            <VaultDoorAnimation />
          </Animated.View>
        )}
        {index === 2 && (
          <Animated.View entering={FadeIn.delay(300).duration(800)} style={styles.iconContainer}>
            <View style={styles.expertGrid}>
              {['S', 'M', 'D'].map((letter, i) => (
                <View key={i} style={styles.expertBubble}>
                  <Text style={styles.expertLetter}>{letter}</Text>
                  <View style={styles.expertVerified}>
                    <Ionicons name="shield-checkmark" size={10} color={Colors.gold} />
                  </View>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        <Animated.Text
          entering={FadeInUp.delay(200).duration(600)}
          style={styles.title}
        >
          {item.title}
        </Animated.Text>
        <Animated.Text
          entering={FadeInUp.delay(400).duration(600)}
          style={styles.subtitle}
        >
          {item.subtitle}
        </Animated.Text>
      </View>
    </View>
  );
}

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const onViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems.length > 0 && viewableItems[0].index != null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }, []);

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
    }
  };

  const handleEnter = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 80);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 160);
    }
    onComplete();
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => <SlideContent item={item} index={index} />}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom + 20, Platform.OS === 'web' ? 54 : 40) }]}>
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === currentIndex && styles.dotActive,
              ]}
            />
          ))}
        </View>

        {isLastSlide ? (
          <Animated.View entering={FadeIn.duration(400)}>
            <Pressable
              onPress={handleEnter}
              style={({ pressed }) => [
                styles.enterButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
            >
              <LinearGradient
                colors={[Colors.gold, Colors.goldDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.enterGradient}
              >
                <Ionicons name="lock-open" size={20} color={Colors.midnight} />
                <Text style={styles.enterText}>Enter the Vault</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        ) : (
          <View style={styles.navRow}>
            <Pressable
              onPress={handleEnter}
              style={styles.skipButton}
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
            <Pressable
              onPress={handleNext}
              style={({ pressed }) => [
                styles.nextButton,
                pressed && { opacity: 0.85 },
              ]}
            >
              <View style={styles.nextCircle}>
                <Ionicons name="chevron-forward" size={22} color={Colors.midnight} />
              </View>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnight,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideContent: {
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 24,
  },
  iconContainer: {
    marginBottom: 16,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.goldMuted,
    borderWidth: 2,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expertGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  expertBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expertLetter: {
    color: Colors.gold,
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  expertVerified: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.midnightCard,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: Colors.cream,
    fontSize: 34,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
    lineHeight: 42,
  },
  subtitle: {
    color: Colors.creamDim,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: 28,
    paddingHorizontal: 32,
  },
  pagination: {
    flexDirection: 'row',
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  dotActive: {
    backgroundColor: Colors.gold,
    width: 24,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  skipText: {
    color: Colors.creamDim,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
  },
  nextButton: {
    borderRadius: 28,
  },
  nextCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enterButton: {
    borderRadius: 28,
    overflow: 'hidden',
    width: '100%',
  },
  enterGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  enterText: {
    color: Colors.midnight,
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
  },
});
