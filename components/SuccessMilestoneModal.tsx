import React from 'react';
import {
  StyleSheet, View, Text, Pressable, Platform, Modal, Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInUp } from 'react-native-reanimated';
import Colors from '@/constants/colors';

interface SuccessMilestoneModalProps {
  visible: boolean;
  onDismiss: () => void;
}

const BlurWrap = Platform.OS === 'web'
  ? ({ children, style }: any) => <View style={[style, { backgroundColor: 'rgba(26,15,11,0.95)' }]}>{children}</View>
  : BlurView;

export default function SuccessMilestoneModal({ visible, onDismiss }: SuccessMilestoneModalProps) {
  const handleReview = () => {
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (Platform.OS === 'ios') {
      Linking.openURL('https://apps.apple.com/app/id0000000000?action=write-review');
    } else if (Platform.OS === 'android') {
      Linking.openURL('https://play.google.com/store/apps/details?id=com.vaulted.app');
    }
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <Animated.View entering={FadeInUp.duration(500).springify()} style={styles.modalContainer}>
          <BlurWrap style={styles.blurWrap}>
            <LinearGradient
              colors={['rgba(26,15,11,0.92)', 'rgba(26,15,11,0.97)']}
              style={styles.modalContent}
            >
              <Pressable onPress={onDismiss} style={styles.closeButton}>
                <Ionicons name="close" size={20} color={Colors.creamDim} />
              </Pressable>

              <View style={styles.iconContainer}>
                <LinearGradient
                  colors={[Colors.gold, Colors.goldDim]}
                  style={styles.iconGradient}
                >
                  <Ionicons name="diamond" size={32} color={Colors.midnight} />
                </LinearGradient>
              </View>

              <Text style={styles.title}>The Vault is Open</Text>
              <Text style={styles.message}>
                You now possess intelligence that 99% of people will never see. If this playbook changed your perspective, help us keep the Vault exclusive by leaving a review.
              </Text>

              <Pressable
                onPress={handleReview}
                style={({ pressed }) => [
                  styles.reviewButton,
                  pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
                ]}
              >
                <LinearGradient
                  colors={[Colors.gold, Colors.goldDim]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.reviewButtonGradient}
                >
                  <Ionicons name="star" size={18} color={Colors.midnight} />
                  <Text style={styles.reviewButtonText}>Leave a Review</Text>
                </LinearGradient>
              </Pressable>

              <Pressable onPress={onDismiss}>
                <Text style={styles.dismissText}>Maybe later</Text>
              </Pressable>
            </LinearGradient>
          </BlurWrap>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  blurWrap: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  modalContent: {
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.whiteAlpha,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginBottom: 4,
  },
  iconGradient: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: Colors.gold,
    fontSize: 24,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
  },
  message: {
    color: Colors.creamDim,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 21,
  },
  reviewButton: {
    borderRadius: 28,
    overflow: 'hidden',
    marginTop: 8,
    width: '100%',
  },
  reviewButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  reviewButtonText: {
    color: Colors.midnight,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  dismissText: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    opacity: 0.6,
    marginTop: 4,
  },
});
