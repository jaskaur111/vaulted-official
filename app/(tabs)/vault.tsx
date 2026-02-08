import React, { useState, useCallback } from 'react';
import {
  StyleSheet, View, Text, FlatList, Pressable, Platform,
  StatusBar, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useVault } from '@/lib/VaultContext';

export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const { playbooks, purchasedIds, isAuthenticated, setAuthenticated } = useVault();
  const [authFailed, setAuthFailed] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const purchasedPlaybooks = playbooks.filter(p => purchasedIds.includes(p.id));

  const authenticate = useCallback(async () => {
    if (Platform.OS === 'web') {
      setAuthenticated(true);
      return;
    }
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        setAuthenticated(true);
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Your Vault',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });
      if (result.success) {
        if (Platform.OS !== 'web') {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        setAuthenticated(true);
        setAuthFailed(false);
      } else {
        setAuthFailed(true);
      }
    } catch {
      setAuthenticated(true);
    }
  }, [setAuthenticated]);

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={[styles.lockScreen, { paddingTop: insets.top + webTopInset }]}>
          <Animated.View entering={FadeIn.duration(800)} style={styles.lockContent}>
            <View style={styles.lockIconOuter}>
              <View style={styles.lockIconInner}>
                <Ionicons name="lock-closed" size={40} color={Colors.gold} />
              </View>
            </View>
            <Text style={styles.lockTitle}>Your Vault</Text>
            <Text style={styles.lockSubtitle}>
              Biometric authentication required to access your purchased intelligence
            </Text>
            <Pressable
              onPress={authenticate}
              style={({ pressed }) => [
                styles.unlockButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
            >
              <LinearGradient
                colors={[Colors.gold, Colors.goldDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.unlockButtonGradient}
              >
                <Ionicons name="finger-print" size={22} color={Colors.midnight} />
                <Text style={styles.unlockButtonText}>Authenticate</Text>
              </LinearGradient>
            </Pressable>
            {authFailed && (
              <Text style={styles.authFailedText}>Authentication failed. Try again.</Text>
            )}
            <Text style={styles.lockFooter}>{purchasedIds.length} playbooks secured</Text>
          </Animated.View>
        </View>
      </View>
    );
  }

  const renderItem = ({ item, index }: { item: typeof playbooks[0]; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(400)}>
      <Pressable
        onPress={() => {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push({ pathname: '/playbook/[id]', params: { id: item.id } });
        }}
        style={({ pressed }) => [
          styles.vaultCard,
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
      >
        <LinearGradient
          colors={[item.coverGradient[0], item.coverGradient[1]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.vaultCardGradient}
        >
          <MaterialCommunityIcons name="shield-check" size={24} color="rgba(255,255,255,0.3)" />
        </LinearGradient>
        <View style={styles.vaultCardContent}>
          <Text style={styles.vaultCardCategory}>{item.category}</Text>
          <Text style={styles.vaultCardTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.vaultCardMeta}>
            <Ionicons name="shield-checkmark" size={12} color={Colors.verified} />
            <Text style={styles.vaultCardCreator}>{item.creatorName}</Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={Colors.creamDim} />
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={purchasedPlaybooks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: insets.top + webTopInset + 12, paddingBottom: 120 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <Animated.View entering={FadeIn.duration(500)} style={styles.headerRow}>
              <View>
                <Text style={styles.headerTitle}>Personal Vault</Text>
                <Text style={styles.headerSubtitle}>Secured with biometric lock</Text>
              </View>
              <View style={styles.headerActions}>
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push('/about');
                  }}
                >
                  <Ionicons name="information-circle-outline" size={22} color={Colors.creamDim} />
                </Pressable>
                <Pressable
                  onPress={() => {
                    setAuthenticated(false);
                    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  }}
                >
                  <Ionicons name="lock-closed" size={22} color={Colors.gold} />
                </Pressable>
              </View>
            </Animated.View>

            <View style={styles.statsBar}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{purchasedPlaybooks.length}</Text>
                <Text style={styles.statLabel}>Unlocked</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {purchasedPlaybooks.reduce((acc, p) => acc + p.yearsExperience, 0)}
                </Text>
                <Text style={styles.statLabel}>Years of Expertise</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {new Set(purchasedPlaybooks.map(p => p.category)).size}
                </Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptySafeOuter}>
              <View style={styles.emptySafeInner}>
                <MaterialCommunityIcons name="safe-square-outline" size={64} color={Colors.gold} />
              </View>
            </View>
            <Text style={styles.emptyTitle}>Your future secrets will be stored here</Text>
            <Text style={styles.emptySubtitle}>
              Unlock playbooks from the feed to begin building your personal intelligence vault
            </Text>
          </View>
        }
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnight,
  },
  lockScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  lockContent: {
    alignItems: 'center',
    gap: 20,
  },
  lockIconOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  lockIconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  lockTitle: {
    color: Colors.cream,
    fontSize: 26,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  lockSubtitle: {
    color: Colors.creamDim,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 20,
  },
  unlockButton: {
    borderRadius: 28,
    overflow: 'hidden',
    marginTop: 8,
  },
  unlockButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 32,
    paddingVertical: 14,
  },
  unlockButtonText: {
    color: Colors.midnight,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  authFailedText: {
    color: Colors.error,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  lockFooter: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    opacity: 0.6,
    marginTop: 16,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerTitle: {
    color: Colors.gold,
    fontSize: 26,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  headerSubtitle: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: Colors.whiteAlpha,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    color: Colors.gold,
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
  },
  statLabel: {
    color: Colors.creamDim,
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.glassBorder,
  },
  vaultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    overflow: 'hidden',
  },
  vaultCardGradient: {
    width: 60,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaultCardContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 3,
  },
  vaultCardCategory: {
    color: Colors.gold,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  vaultCardTitle: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    lineHeight: 18,
  },
  vaultCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  vaultCardCreator: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptySafeOuter: {
    width: 120,
    height: 120,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    marginBottom: 8,
  },
  emptySafeInner: {
    width: 96,
    height: 96,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.goldMuted,
  },
  emptyTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
    maxWidth: 260,
  },
  emptySubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 18,
  },
});
