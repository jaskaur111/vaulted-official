import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
  StyleSheet, View, Text, ScrollView, Pressable, Platform,
  StatusBar, Alert, Dimensions, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ScreenCapture from 'expo-screen-capture';
import Animated, {
  FadeIn, FadeInUp, FadeInDown, SlideInUp,
  useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing,
} from 'react-native-reanimated';
import { useLocalSearchParams, router } from 'expo-router';
import Colors from '@/constants/colors';
import { useVault } from '@/lib/VaultContext';
import VaultUnlockAnimation from '@/components/VaultUnlockAnimation';
import SuccessMilestoneModal from '@/components/SuccessMilestoneModal';

const { width } = Dimensions.get('window');
const COMMITMENT_DURATION = 15;
const BLUR_PREVIEW_DURATION = 5;

export default function PlaybookDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    playbooks, purchasedIds, credits, isMember, freeUnlocks,
    purchasePlaybook, isAuthenticated,
    lockPurchase, startCommitmentWindow, isRefundable, refundPlaybook, isSuspended,
  } = useVault();
  const [showUnlockAnimation, setShowUnlockAnimation] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [showMilestone, setShowMilestone] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const [blurPreviewActive, setBlurPreviewActive] = useState(false);
  const [blurCountdown, setBlurCountdown] = useState(BLUR_PREVIEW_DURATION);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [contentRevealed, setContentRevealed] = useState(false);
  const [commitmentSeconds, setCommitmentSeconds] = useState(COMMITMENT_DURATION);
  const [commitmentActive, setCommitmentActive] = useState(false);
  const [commitmentLocked, setCommitmentLocked] = useState(false);
  const commitmentTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const blurTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [screenshotBlocked, setScreenshotBlocked] = useState(false);
  const [showSecurityAlert, setShowSecurityAlert] = useState(false);
  const vaultId = useMemo(() => 'VLT-' + (id || '').slice(0, 4).toUpperCase() + '-' + Date.now().toString(36).slice(-4).toUpperCase(), [id]);

  const blurOpacity = useSharedValue(1);

  useEffect(() => {
    if (justUnlocked) {
      const timer = setTimeout(() => {
        setShowMilestone(true);
      }, 180000);
      return () => clearTimeout(timer);
    }
  }, [justUnlocked]);

  useEffect(() => {
    return () => {
      if (commitmentTimerRef.current) clearInterval(commitmentTimerRef.current);
      if (blurTimerRef.current) clearInterval(blurTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!contentRevealed || commitmentLocked) return;
    if (Platform.OS === 'web') return;
    ScreenCapture.preventScreenCaptureAsync('playbook-cloak');
    const subscription = ScreenCapture.addScreenshotListener(() => {
      setScreenshotBlocked(true);
      setShowSecurityAlert(true);
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    });
    return () => {
      ScreenCapture.allowScreenCaptureAsync('playbook-cloak');
      subscription.remove();
    };
  }, [contentRevealed, commitmentLocked]);

  const playbook = useMemo(() => playbooks.find(p => p.id === id), [playbooks, id]);
  const wasPreviouslyPurchased = purchasedIds.includes(id || '');
  const isPurchased = wasPreviouslyPurchased || justUnlocked;

  const previouslyLocked = useMemo(() => {
    if (!wasPreviouslyPurchased || !id) return false;
    return !isRefundable(id);
  }, [wasPreviouslyPurchased, id, isRefundable]);

  useEffect(() => {
    if (wasPreviouslyPurchased && !previouslyLocked && id) {
      setContentRevealed(true);
    }
    if (wasPreviouslyPurchased && previouslyLocked) {
      setContentRevealed(true);
      setCommitmentLocked(true);
    }
  }, [wasPreviouslyPurchased, previouslyLocked, id]);

  if (!playbook) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTopInset }]}>
        <Text style={styles.errorText}>Playbook not found</Text>
      </View>
    );
  }

  const canAfford = credits >= playbook.price;
  const canUseFreeUnlock = isMember && freeUnlocks > 0;

  const handleUnlock = async () => {
    if (!isAuthenticated && Platform.OS !== 'web') {
      Alert.alert('Authentication Required', 'Please authenticate in the Vault tab first to make purchases.');
      return;
    }

    if (isSuspended) {
      Alert.alert('Account Suspended', 'Your account has been flagged for review. Gold Credit purchases are temporarily suspended.');
      return;
    }

    if (!canAfford && !canUseFreeUnlock) {
      Alert.alert('Insufficient Credits', `You need ${playbook.price} Gold Credits. You have ${credits}.`);
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 80);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), 160);
    }
    setShowUnlockAnimation(true);
  };

  const handleUnlockComplete = async () => {
    const success = await purchasePlaybook(playbook.id, playbook.price);
    if (success) {
      setJustUnlocked(true);
      setShowUnlockAnimation(false);
      setBlurPreviewActive(true);
      setBlurCountdown(BLUR_PREVIEW_DURATION);
      blurOpacity.value = 1;

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      let remaining = BLUR_PREVIEW_DURATION;
      blurTimerRef.current = setInterval(() => {
        remaining -= 1;
        setBlurCountdown(remaining);
        if (remaining <= 0) {
          if (blurTimerRef.current) clearInterval(blurTimerRef.current);
          blurTimerRef.current = null;
        }
      }, 1000);
    } else {
      setShowUnlockAnimation(false);
      Alert.alert('Failed', 'Could not complete the purchase.');
    }
  };

  const handleConfirmReveal = () => {
    setShowConfirmModal(false);
    setBlurPreviewActive(false);
    setContentRevealed(true);
    blurOpacity.value = withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) });

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    startCommitmentWindow(playbook.id);

    setCommitmentActive(true);
    setCommitmentSeconds(COMMITMENT_DURATION);
    let remaining = COMMITMENT_DURATION;
    commitmentTimerRef.current = setInterval(() => {
      remaining -= 1;
      setCommitmentSeconds(remaining);
      if (remaining <= 0) {
        if (commitmentTimerRef.current) clearInterval(commitmentTimerRef.current);
        commitmentTimerRef.current = null;
        setCommitmentActive(false);
        setCommitmentLocked(true);
        lockPurchase(playbook.id);
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }
      }
    }, 1000);
  };

  const handleRefund = async () => {
    if (commitmentLocked) {
      Alert.alert('Sale Finalized', 'The commitment window has passed. This sale is permanently locked to protect the creator.');
      return;
    }

    Alert.alert(
      'Request Refund',
      `Return this playbook and receive ${playbook.price} Gold Credits back? This will affect your Trust Score.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Refund',
          style: 'destructive',
          onPress: async () => {
            const success = await refundPlaybook(playbook.id);
            if (success) {
              setJustUnlocked(false);
              setBlurPreviewActive(false);
              setContentRevealed(false);
              setCommitmentActive(false);
              if (commitmentTimerRef.current) {
                clearInterval(commitmentTimerRef.current);
                commitmentTimerRef.current = null;
              }
              if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }
            } else {
              Alert.alert('Refund Failed', 'Unable to process refund. The commitment window may have expired.');
            }
          },
        },
      ]
    );
  };

  const blurAnimStyle = useAnimatedStyle(() => ({
    opacity: blurOpacity.value,
  }));

  const canTapConfirmReveal = blurPreviewActive && blurCountdown <= 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {showUnlockAnimation && (
        <VaultUnlockAnimation
          onComplete={handleUnlockComplete}
          title={playbook.title}
        />
      )}

      <SuccessMilestoneModal
        visible={showMilestone}
        onDismiss={() => setShowMilestone(false)}
      />

      <Modal
        visible={showSecurityAlert}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowSecurityAlert(false);
          setScreenshotBlocked(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={['#2D0A0A', Colors.midnight]}
              style={styles.modalGradient}
            >
              <View style={styles.securityAlertIcon}>
                <Ionicons name="warning" size={32} color={Colors.error} />
              </View>
              <Text style={styles.securityAlertTitle}>Security Alert</Text>
              <Text style={styles.securityAlertSubtitle}>DIGITAL CLOAK ACTIVATED</Text>

              <View style={styles.modalDivider} />

              <Text style={styles.securityAlertBody}>
                A screenshot attempt was detected. To protect the creator's intellectual property, the content has been temporarily shielded.
              </Text>

              <View style={styles.securityTermsCard}>
                <View style={styles.modalTermRow}>
                  <Ionicons name="eye-off" size={16} color={Colors.error} />
                  <Text style={styles.modalTermText}>Screen capture is blocked while viewing protected content</Text>
                </View>
                <View style={styles.modalTermRow}>
                  <Ionicons name="shield" size={16} color={Colors.gold} />
                  <Text style={styles.modalTermText}>Digital watermarks track unauthorized distribution</Text>
                </View>
                <View style={styles.modalTermRow}>
                  <Ionicons name="alert-circle" size={16} color={Colors.error} />
                  <Text style={styles.modalTermText}>Repeated attempts may flag your account for review</Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  setShowSecurityAlert(false);
                  setScreenshotBlocked(false);
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }
                }}
                style={({ pressed }) => [
                  styles.securityDismissButton,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <Text style={styles.securityDismissText}>I Understand</Text>
              </Pressable>
            </LinearGradient>
          </View>
        </View>
      </Modal>

      {screenshotBlocked && (
        <View style={styles.screenshotShield}>
          <LinearGradient
            colors={[Colors.midnightDeep, Colors.midnight, Colors.midnightDeep]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.shieldContent}>
            <Ionicons name="shield" size={48} color={Colors.gold} />
            <Text style={styles.shieldTitle}>Content Shielded</Text>
            <Text style={styles.shieldSubtitle}>Digital Cloak engaged</Text>
          </View>
        </View>
      )}

      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <LinearGradient
              colors={[Colors.midnightLight, Colors.midnight]}
              style={styles.modalGradient}
            >
              <View style={styles.modalIconContainer}>
                <Ionicons name="shield-checkmark" size={32} color={Colors.gold} />
              </View>
              <Text style={styles.modalTitle}>Confirm Reveal</Text>
              <Text style={styles.modalSubtitle}>Creator Protection Protocol</Text>

              <View style={styles.modalDivider} />

              <Text style={styles.modalBody}>
                By revealing this intelligence, you acknowledge that all sales are final after 15 seconds.
              </Text>

              <View style={styles.modalTermsCard}>
                <View style={styles.modalTermRow}>
                  <Ionicons name="time-outline" size={16} color={Colors.gold} />
                  <Text style={styles.modalTermText}>15-second commitment window begins on reveal</Text>
                </View>
                <View style={styles.modalTermRow}>
                  <Ionicons name="lock-closed-outline" size={16} color={Colors.gold} />
                  <Text style={styles.modalTermText}>Sale permanently locked after window expires</Text>
                </View>
                <View style={styles.modalTermRow}>
                  <Ionicons name="alert-circle-outline" size={16} color={Colors.error} />
                  <Text style={styles.modalTermText}>Excessive refunds will affect your Trust Score</Text>
                </View>
              </View>

              <View style={styles.modalActions}>
                <Pressable
                  onPress={() => setShowConfirmModal(false)}
                  style={styles.modalCancelButton}
                >
                  <Text style={styles.modalCancelText}>Go Back</Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmReveal}
                  style={({ pressed }) => [
                    styles.modalConfirmButton,
                    pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <LinearGradient
                    colors={[Colors.gold, Colors.goldDim]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.modalConfirmGradient}
                  >
                    <Ionicons name="eye" size={18} color={Colors.midnight} />
                    <Text style={styles.modalConfirmText}>Reveal Intelligence</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={{ paddingBottom: isPurchased ? (commitmentActive ? 100 : 40) : 120 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[playbook.coverGradient[0], playbook.coverGradient[1], Colors.midnight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[styles.heroGradient, { paddingTop: insets.top + webTopInset + 12 }]}
        >
          <View style={styles.heroNav}>
            <Pressable
              onPress={() => {
                if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.back();
              }}
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={22} color={Colors.cream} />
            </Pressable>
            <View style={styles.heroBadgeRow}>
              {isPurchased && commitmentLocked && (
                <View style={styles.lockedBadge}>
                  <Ionicons name="lock-closed" size={12} color={Colors.cream} />
                  <Text style={styles.lockedBadgeText}>Finalized</Text>
                </View>
              )}
              {isPurchased && !commitmentLocked && (
                <View style={styles.unlockedHeroBadge}>
                  <Ionicons name="lock-open" size={12} color={Colors.gold} />
                  <Text style={styles.unlockedHeroText}>Unlocked</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.heroContent}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{playbook.category}</Text>
            </View>
            <Animated.Text entering={FadeIn.duration(500)} style={styles.heroTitle}>
              {playbook.title}
            </Animated.Text>
            <Animated.Text entering={FadeIn.delay(100).duration(500)} style={styles.heroSubtitle}>
              {playbook.subtitle}
            </Animated.Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <Animated.View entering={FadeInUp.delay(200).duration(400)} style={styles.creatorCard}>
            <View style={styles.creatorLeft}>
              <View style={styles.creatorAvatar}>
                <Text style={styles.creatorAvatarText}>{playbook.creatorName.charAt(0)}</Text>
              </View>
              <View style={styles.creatorInfo}>
                <View style={styles.creatorNameRow}>
                  <Text style={styles.creatorName}>{playbook.creatorName}</Text>
                  {playbook.verified && (
                    <View style={styles.verifiedExpertBadge}>
                      <Ionicons name="shield-checkmark" size={12} color={Colors.gold} />
                      <Text style={styles.verifiedExpertText}>VERIFIED EXPERT</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.creatorRole}>{playbook.creatorRole}</Text>
              </View>
            </View>
            <View style={styles.proofBadge}>
              <Ionicons name="ribbon" size={16} color={Colors.gold} />
              <Text style={styles.proofText}>Proof of{'\n'}Experience</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(400)} style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="star" size={18} color={Colors.gold} />
              <Text style={styles.statValue}>{playbook.rating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="people" size={18} color={Colors.gold} />
              <Text style={styles.statValue}>{playbook.purchaseCount.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Unlocked</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="time" size={18} color={Colors.gold} />
              <Text style={styles.statValue}>{playbook.yearsExperience}</Text>
              <Text style={styles.statLabel}>Years Exp</Text>
            </View>
          </Animated.View>

          {isPurchased ? (
            <Animated.View entering={FadeInDown.delay(400).duration(500)}>
              <View style={styles.fullContentHeader}>
                <MaterialCommunityIcons name="shield-check" size={20} color={Colors.gold} />
                <Text style={styles.fullContentTitle}>Full Intelligence</Text>
                {commitmentActive && (
                  <View style={styles.timerBadge}>
                    <Ionicons name="time" size={14} color={Colors.cream} />
                    <Text style={styles.timerText}>{commitmentSeconds}s</Text>
                  </View>
                )}
              </View>

              <View style={styles.fullContentCard}>
                <Text style={styles.fullContentText}>{playbook.fullContent}</Text>

                {contentRevealed && !blurPreviewActive && (
                  <View style={styles.watermarkOverlay} pointerEvents="none">
                    {[0, 1, 2, 3, 4].map(i => (
                      <Text key={i} style={[styles.watermarkText, { top: 30 + i * 80, transform: [{ rotate: '-25deg' }] }]}>
                        {vaultId}
                      </Text>
                    ))}
                  </View>
                )}

                {blurPreviewActive && (
                  <Animated.View style={[styles.blurOverlay, blurAnimStyle]}>
                    {Platform.OS !== 'web' ? (
                      <BlurView
                        intensity={40}
                        tint="dark"
                        style={StyleSheet.absoluteFill}
                      />
                    ) : (
                      <View style={[StyleSheet.absoluteFill, styles.webBlurFallback]} />
                    )}
                    <View style={styles.blurContentOverlay}>
                      <View style={styles.blurIconContainer}>
                        <Ionicons name="eye-off" size={28} color={Colors.gold} />
                      </View>
                      <Text style={styles.blurTitle}>Blurred Preview</Text>
                      <Text style={styles.blurSubtitle}>
                        Content is protected until you confirm reveal
                      </Text>
                      {blurCountdown > 0 ? (
                        <View style={styles.blurCountdownContainer}>
                          <Text style={styles.blurCountdownLabel}>Preview available in</Text>
                          <Text style={styles.blurCountdownValue}>{blurCountdown}</Text>
                        </View>
                      ) : (
                        <Pressable
                          onPress={() => setShowConfirmModal(true)}
                          style={({ pressed }) => [
                            styles.confirmRevealButton,
                            pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
                          ]}
                        >
                          <LinearGradient
                            colors={[Colors.gold, Colors.goldDim]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.confirmRevealGradient}
                          >
                            <Ionicons name="eye" size={18} color={Colors.midnight} />
                            <Text style={styles.confirmRevealText}>Confirm Reveal</Text>
                          </LinearGradient>
                        </Pressable>
                      )}
                    </View>
                  </Animated.View>
                )}
              </View>

              {commitmentActive && (
                <View style={styles.commitmentBar}>
                  <View style={styles.commitmentInfo}>
                    <Ionicons name="shield-half-outline" size={16} color={Colors.gold} />
                    <Text style={styles.commitmentText}>
                      Refund available for {commitmentSeconds}s
                    </Text>
                  </View>
                  <View style={styles.commitmentProgressTrack}>
                    <View
                      style={[
                        styles.commitmentProgressFill,
                        { width: `${(commitmentSeconds / COMMITMENT_DURATION) * 100}%` },
                      ]}
                    />
                  </View>
                </View>
              )}

              {commitmentLocked && (
                <View style={styles.finalizedBanner}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.verified} />
                  <Text style={styles.finalizedText}>Sale finalized — Creator protected</Text>
                </View>
              )}

              {isPurchased && !commitmentLocked && contentRevealed && commitmentActive && (
                <Pressable onPress={handleRefund} style={styles.refundButton}>
                  <Ionicons name="return-down-back" size={16} color={Colors.error} />
                  <Text style={styles.refundText}>Request Refund</Text>
                </Pressable>
              )}
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInDown.delay(400).duration(500)}>
              <View style={styles.previewHeader}>
                <Feather name="eye" size={16} color={Colors.gold} />
                <Text style={styles.previewTitle}>Preview</Text>
              </View>
              <View style={styles.previewCard}>
                <Text style={styles.previewText}>{playbook.previewText}</Text>
                <LinearGradient
                  colors={['transparent', Colors.midnightCard]}
                  style={styles.previewFade}
                />
              </View>

              <View style={styles.lockedSection}>
                <View style={styles.lockedIconContainer}>
                  <Ionicons name="lock-closed" size={28} color={Colors.gold} />
                </View>
                <Text style={styles.lockedTitle}>Full Playbook Locked</Text>
                <Text style={styles.lockedSubtitle}>
                  Unlock this intelligence with {canUseFreeUnlock ? 'your Executive Member free unlock' : `${playbook.price} Gold Credits`}
                </Text>
              </View>

              <View style={styles.antiTheftNotice}>
                <Ionicons name="shield-checkmark-outline" size={14} color={Colors.goldDim} />
                <Text style={styles.antiTheftText}>
                  Protected by Digital Cloak — 15s commitment window
                </Text>
              </View>
            </Animated.View>
          )}
        </View>
      </ScrollView>

      {!isPurchased && (
        <Animated.View
          entering={SlideInUp.delay(600).duration(400)}
          style={[styles.purchaseBar, { paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 34 : 20) }]}
        >
          <LinearGradient
            colors={[Colors.midnightDeep, Colors.midnight]}
            style={styles.purchaseBarGradient}
          >
            <View style={styles.purchaseInfo}>
              <View style={styles.purchasePriceRow}>
                <MaterialCommunityIcons name="circle-multiple" size={18} color={Colors.gold} />
                <Text style={styles.purchasePrice}>{playbook.price}</Text>
              </View>
              <Text style={styles.purchaseLabel}>
                {canUseFreeUnlock ? 'Free with membership' : 'Gold Credits'}
              </Text>
            </View>
            <Pressable
              onPress={handleUnlock}
              style={({ pressed }) => [
                styles.purchaseButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
                !canAfford && !canUseFreeUnlock && { opacity: 0.5 },
              ]}
            >
              <LinearGradient
                colors={[Colors.gold, Colors.goldDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.purchaseButtonGradient}
              >
                <Ionicons name="lock-open" size={18} color={Colors.midnight} />
                <Text style={styles.purchaseButtonText}>Unlock Now</Text>
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnight,
  },
  errorText: {
    color: Colors.cream,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 60,
  },
  heroGradient: {
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  heroNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeRow: {
    flexDirection: 'row',
  },
  unlockedHeroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  unlockedHeroText: {
    color: Colors.gold,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  lockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  lockedBadgeText: {
    color: Colors.verified,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  heroContent: {
    gap: 10,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    color: '#fff',
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 26,
    fontFamily: 'PlayfairDisplay_700Bold',
    lineHeight: 32,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  body: {
    paddingHorizontal: 20,
    gap: 16,
  },
  creatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  creatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  creatorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorAvatarText: {
    color: Colors.gold,
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  creatorInfo: {
    flex: 1,
    gap: 2,
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  creatorName: {
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  creatorRole: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  proofBadge: {
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.goldMuted,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  proofText: {
    color: Colors.gold,
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  statValue: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    color: Colors.creamDim,
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  previewTitle: {
    color: Colors.gold,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  previewCard: {
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  previewText: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  previewFade: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  lockedSection: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 10,
  },
  lockedIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  lockedSubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    maxWidth: 260,
  },
  antiTheftNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  antiTheftText: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  fullContentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fullContentTitle: {
    color: Colors.gold,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    flex: 1,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(207, 102, 121, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(207, 102, 121, 0.3)',
  },
  timerText: {
    color: Colors.error,
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  fullContentCard: {
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    overflow: 'hidden',
    position: 'relative' as const,
    minHeight: 200,
  },
  fullContentText: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 14,
    overflow: 'hidden',
    zIndex: 10,
  },
  webBlurFallback: {
    backgroundColor: 'rgba(26, 15, 11, 0.92)',
    backdropFilter: 'blur(20px)',
  } as any,
  blurContentOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    zIndex: 11,
  },
  blurIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  blurTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: 6,
  },
  blurSubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    maxWidth: 240,
    marginBottom: 20,
  },
  blurCountdownContainer: {
    alignItems: 'center',
    gap: 4,
  },
  blurCountdownLabel: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  blurCountdownValue: {
    color: Colors.gold,
    fontSize: 36,
    fontFamily: 'Inter_700Bold',
  },
  confirmRevealButton: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  confirmRevealGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  confirmRevealText: {
    color: Colors.midnight,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  commitmentBar: {
    marginTop: 12,
    backgroundColor: Colors.midnightCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(207, 102, 121, 0.2)',
    gap: 10,
  },
  commitmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commitmentText: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  commitmentProgressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  commitmentProgressFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 2,
  },
  finalizedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.2)',
  },
  finalizedText: {
    color: Colors.verified,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  refundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(207, 102, 121, 0.3)',
    backgroundColor: 'rgba(207, 102, 121, 0.08)',
  },
  refundText: {
    color: Colors.error,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  purchaseBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  purchaseBarGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.glassBorder,
  },
  purchaseInfo: {
    gap: 2,
  },
  purchasePriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  purchasePrice: {
    color: Colors.gold,
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
  },
  purchaseLabel: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  purchaseButton: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  purchaseButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  purchaseButtonText: {
    color: Colors.midnight,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  verifiedExpertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.goldMuted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  verifiedExpertText: {
    color: Colors.gold,
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  modalGradient: {
    padding: 28,
    alignItems: 'center',
  },
  modalIconContainer: {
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
  modalTitle: {
    color: Colors.cream,
    fontSize: 22,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: Colors.goldDim,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  modalDivider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.goldBorder,
    borderRadius: 1,
    marginVertical: 20,
  },
  modalBody: {
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  modalTermsCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  modalTermRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalTermText: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  modalActions: {
    width: '100%',
    gap: 10,
  },
  modalCancelButton: {
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  modalCancelText: {
    color: Colors.creamDim,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  modalConfirmButton: {
    borderRadius: 28,
    overflow: 'hidden',
  },
  modalConfirmGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
  },
  modalConfirmText: {
    color: Colors.midnight,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  securityAlertIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(207, 102, 121, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(207, 102, 121, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  securityAlertTitle: {
    color: Colors.cream,
    fontSize: 22,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: 4,
  },
  securityAlertSubtitle: {
    color: Colors.error,
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  securityAlertBody: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  securityTermsCard: {
    width: '100%',
    backgroundColor: 'rgba(207, 102, 121, 0.06)',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(207, 102, 121, 0.15)',
  },
  securityDismissButton: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 28,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  securityDismissText: {
    color: Colors.gold,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  screenshotShield: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shieldContent: {
    alignItems: 'center',
    gap: 12,
  },
  shieldTitle: {
    color: Colors.cream,
    fontSize: 20,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  shieldSubtitle: {
    color: Colors.goldDim,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  watermarkOverlay: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    zIndex: 5,
  },
  watermarkText: {
    position: 'absolute',
    left: -20,
    right: -20,
    color: 'rgba(212, 175, 55, 0.06)',
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 8,
    textAlign: 'center',
  },
});
