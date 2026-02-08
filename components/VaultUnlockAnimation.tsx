import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withTiming, withDelay,
  withSequence, withSpring, runOnJS, Easing,
} from 'react-native-reanimated';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';

const { width, height } = Dimensions.get('window');

interface VaultUnlockAnimationProps {
  onComplete: () => void;
  title: string;
}

export default function VaultUnlockAnimation({ onComplete, title }: VaultUnlockAnimationProps) {
  const lockScale = useSharedValue(1);
  const lockRotation = useSharedValue(0);
  const lockOpacity = useSharedValue(1);
  const doorLeftX = useSharedValue(0);
  const doorRightX = useSharedValue(0);
  const revealOpacity = useSharedValue(0);
  const revealScale = useSharedValue(0.8);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.5);

  useEffect(() => {
    const triggerHaptic = (style: Haptics.ImpactFeedbackStyle) => {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(style);
      }
    };

    lockScale.value = withSequence(
      withTiming(1.2, { duration: 300 }),
      withTiming(0.9, { duration: 200 }),
      withSpring(1.1, { damping: 3, stiffness: 200 }),
    );

    lockRotation.value = withSequence(
      withDelay(100, withTiming(-15, { duration: 100 })),
      withTiming(15, { duration: 100 }),
      withTiming(-10, { duration: 80 }),
      withTiming(10, { duration: 80 }),
      withTiming(0, { duration: 60 }),
    );

    setTimeout(() => triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy), 100);
    setTimeout(() => triggerHaptic(Haptics.ImpactFeedbackStyle.Medium), 300);

    glowOpacity.value = withDelay(500, withTiming(1, { duration: 400 }));
    glowScale.value = withDelay(500, withSpring(1.5, { damping: 8 }));

    lockOpacity.value = withDelay(800, withTiming(0, { duration: 300 }));
    lockScale.value = withDelay(800, withTiming(0.3, { duration: 300 }));

    setTimeout(() => triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy), 900);

    doorLeftX.value = withDelay(900, withTiming(-width, {
      duration: 600,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }));
    doorRightX.value = withDelay(900, withTiming(width, {
      duration: 600,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }));

    revealOpacity.value = withDelay(1200, withTiming(1, { duration: 400 }));
    revealScale.value = withDelay(1200, withSpring(1, { damping: 12, stiffness: 100 }));

    setTimeout(() => {
      triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
      onComplete();
    }, 2000);
  }, []);

  const lockStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: lockScale.value },
      { rotate: `${lockRotation.value}deg` },
    ],
    opacity: lockOpacity.value,
  }));

  const leftDoorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: doorLeftX.value }],
  }));

  const rightDoorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: doorRightX.value }],
  }));

  const revealStyle = useAnimatedStyle(() => ({
    opacity: revealOpacity.value,
    transform: [{ scale: revealScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.door, styles.doorLeft, leftDoorStyle]}>
        <View style={styles.doorPattern}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={[styles.doorLine, { top: 60 + i * 50 }]} />
          ))}
        </View>
      </Animated.View>
      <Animated.View style={[styles.door, styles.doorRight, rightDoorStyle]}>
        <View style={styles.doorPattern}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={[styles.doorLine, { top: 60 + i * 50 }]} />
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.glowCircle, glowStyle]} />

      <Animated.View style={[styles.lockContainer, lockStyle]}>
        <View style={styles.lockOuter}>
          <Ionicons name="lock-closed" size={48} color={Colors.gold} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.revealContainer, revealStyle]}>
        <MaterialCommunityIcons name="shield-check" size={40} color={Colors.gold} />
        <Text style={styles.revealTitle}>Intelligence Unlocked</Text>
        <Text style={styles.revealSubtitle} numberOfLines={2}>{title}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.midnightDeep,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
  },
  door: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: width / 2 + 2,
    backgroundColor: Colors.midnight,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  doorLeft: {
    left: 0,
    borderRightWidth: 2,
    borderRightColor: Colors.goldDim,
  },
  doorRight: {
    right: 0,
    borderLeftWidth: 2,
    borderLeftColor: Colors.goldDim,
  },
  doorPattern: {
    flex: 1,
  },
  doorLine: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: Colors.goldBorder,
  },
  lockContainer: {
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    zIndex: 5,
  },
  revealContainer: {
    position: 'absolute',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 40,
    zIndex: 15,
  },
  revealTitle: {
    color: Colors.gold,
    fontSize: 22,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
  },
  revealSubtitle: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    opacity: 0.7,
  },
});
