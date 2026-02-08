import React, { useState, useCallback, useMemo } from 'react';
import {
  StyleSheet, View, Text, FlatList, ScrollView, Pressable, Platform,
  StatusBar, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import CATEGORIES from '@/constants/categories';
import PlaybookCard from '@/components/PlaybookCard';
import { useVault } from '@/lib/VaultContext';
import { FEATURED_EXPERTS, type FeaturedExpert } from '@/lib/store';

function FeaturedExpertCard({ expert, index }: { expert: FeaturedExpert; index: number }) {
  return (
    <Animated.View entering={FadeIn.delay(index * 80).duration(400)}>
      <View style={expertStyles.card}>
        <LinearGradient
          colors={expert.gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={expertStyles.cardGradient}
        >
          <View style={expertStyles.avatarCircle}>
            <Text style={expertStyles.avatarText}>{expert.initial}</Text>
          </View>
          <Text style={expertStyles.name} numberOfLines={1}>{expert.name}</Text>
          <Text style={expertStyles.role} numberOfLines={2}>{expert.role}</Text>
          <View style={expertStyles.tagRow}>
            <View style={expertStyles.specialtyTag}>
              <Text style={expertStyles.specialtyText}>{expert.specialty}</Text>
            </View>
          </View>
          <View style={expertStyles.accoladeRow}>
            <Ionicons name="flame" size={11} color={Colors.gold} />
            <Text style={expertStyles.accoladeText}>{expert.accolade}</Text>
          </View>
          <View style={expertStyles.verifiedRow}>
            <Ionicons name="shield-checkmark" size={11} color={Colors.verified} />
            <Text style={expertStyles.verifiedText}>Verified</Text>
          </View>
        </LinearGradient>
      </View>
    </Animated.View>
  );
}

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const { playbooks, purchasedIds, credits, isMember, freeUnlocks, isLoading, refreshData, notifications, dismissNotification } = useVault();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const filtered = selectedCategory === 'all'
    ? playbooks
    : playbooks.filter(p => p.category === selectedCategory);

  const recommendedPlaybooks = useMemo(() => {
    const purchasedCategories = playbooks
      .filter(p => purchasedIds.includes(p.id))
      .map(p => p.category);
    
    const uniqueCategories = [...new Set(purchasedCategories)];
    
    if (uniqueCategories.length > 0) {
      return playbooks
        .filter(p => uniqueCategories.includes(p.category) && !purchasedIds.includes(p.id))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
    }
    
    return playbooks
      .filter(p => !purchasedIds.includes(p.id))
      .sort((a, b) => b.purchaseCount - a.purchaseCount)
      .slice(0, 3);
  }, [playbooks, purchasedIds]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }, [refreshData]);

  const handleCategoryPress = (id: string) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
    setSelectedCategory(id);
  };

  const renderHeader = () => (
    <View>
      <View style={[styles.headerContainer, { paddingTop: insets.top + webTopInset + 12 }]}>
        <Animated.View entering={FadeIn.duration(600)} style={styles.headerTop}>
          <View>
            <Text style={styles.brandName}>VAULTED</Text>
            <Text style={styles.brandTagline}>Blueprints from Experts</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.creditBadge}>
              <MaterialCommunityIcons name="circle-multiple" size={16} color={Colors.gold} />
              <Text style={styles.creditText}>{credits}</Text>
            </View>
            {isMember && (
              <View style={styles.memberBadge}>
                <Ionicons name="diamond" size={12} color={Colors.gold} />
                <Text style={styles.memberText}>{freeUnlocks}</Text>
              </View>
            )}
          </View>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(200).duration(500)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {CATEGORIES.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => handleCategoryPress(item.id)}
                style={[
                  styles.categoryPill,
                  selectedCategory === item.id && styles.categoryPillActive,
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={14}
                  color={selectedCategory === item.id ? Colors.midnight : Colors.creamDim}
                />
                <Text style={[
                  styles.categoryPillText,
                  selectedCategory === item.id && styles.categoryPillTextActive,
                ]}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        <LinearGradient
          colors={[Colors.goldMuted, 'rgba(212,175,55,0.05)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.featuredBanner}
        >
          <View style={styles.bannerContent}>
            <View style={styles.bannerLeft}>
              <View style={styles.bannerBadge}>
                <Ionicons name="flame" size={12} color={Colors.gold} />
                <Text style={styles.bannerBadgeText}>CURATED</Text>
              </View>
              <Text style={styles.bannerTitle}>Human Playbooks</Text>
              <Text style={styles.bannerSubtitle}>
                Life-changing intelligence from verified experts. Not on Google. Not on TikTok.
              </Text>
            </View>
            <MaterialCommunityIcons name="safe-square-outline" size={48} color={Colors.goldDim} />
          </View>
        </LinearGradient>
      </View>

      {notifications.filter(n => !n.read).length > 0 && (
        <View style={styles.notifSection}>
          {notifications.filter(n => !n.read).slice(0, 1).map(notif => (
            <Animated.View key={notif.id} entering={FadeIn.duration(400)}>
              <Pressable
                onPress={() => {
                  if (notif.playbookId) {
                    router.push({ pathname: '/playbook/[id]', params: { id: notif.playbookId } });
                  }
                  dismissNotification(notif.id);
                }}
                style={styles.notifBanner}
              >
                <LinearGradient
                  colors={[Colors.goldMuted, 'rgba(212,175,55,0.03)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.notifGradient}
                >
                  <View style={styles.notifIcon}>
                    <Ionicons name="notifications" size={16} color={Colors.gold} />
                  </View>
                  <View style={styles.notifContent}>
                    <Text style={styles.notifTitle} numberOfLines={1}>{notif.title}</Text>
                    <Text style={styles.notifMessage} numberOfLines={1}>{notif.message}</Text>
                  </View>
                  <Pressable
                    onPress={() => dismissNotification(notif.id)}
                    hitSlop={8}
                  >
                    <Ionicons name="close" size={16} color={Colors.creamDim} />
                  </Pressable>
                </LinearGradient>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      )}

      <View style={styles.featuredSection}>
        <View style={styles.featuredSectionHeader}>
          <View style={styles.featuredBadgeSmall}>
            <Ionicons name="star" size={10} color={Colors.gold} />
            <Text style={styles.featuredBadgeSmallText}>FEATURED</Text>
          </View>
          <Text style={styles.featuredSectionTitle}>Elite Experts</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.expertsList}
        >
          {FEATURED_EXPERTS.map((expert, idx) => (
            <FeaturedExpertCard key={expert.id} expert={expert} index={idx} />
          ))}
        </ScrollView>
      </View>

      {recommendedPlaybooks.length > 0 && (
        <View style={styles.recommendedSection}>
          <View style={styles.recommendedHeader}>
            <View style={styles.recommendedBadge}>
              <Ionicons name="sparkles" size={10} color={Colors.gold} />
              <Text style={styles.recommendedBadgeText}>FOR YOU</Text>
            </View>
            <Text style={styles.recommendedTitle}>Recommended</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.recommendedList}
          >
            {recommendedPlaybooks.map((item, idx) => (
              <Animated.View key={item.id} entering={FadeIn.delay(idx * 100).duration(400)}>
                <Pressable
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({ pathname: '/playbook/[id]', params: { id: item.id } });
                  }}
                  style={({ pressed }) => [
                    styles.recCard,
                    pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <LinearGradient
                    colors={[item.coverGradient[0], item.coverGradient[1]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.recCardGradient}
                  >
                    <View style={styles.recCategoryBadge}>
                      <Text style={styles.recCategoryText}>{item.category}</Text>
                    </View>
                    <Text style={styles.recTitle} numberOfLines={2}>{item.title}</Text>
                  </LinearGradient>
                  <View style={styles.recFooter}>
                    <View style={styles.recCreatorRow}>
                      <Text style={styles.recCreatorName} numberOfLines={1}>{item.creatorName}</Text>
                      {item.verified && (
                        <Ionicons name="shield-checkmark" size={10} color={Colors.gold} />
                      )}
                    </View>
                    <View style={styles.recPriceRow}>
                      <MaterialCommunityIcons name="circle-multiple" size={11} color={Colors.gold} />
                      <Text style={styles.recPrice}>{item.price}</Text>
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Intelligence Feed</Text>
        <Text style={styles.sectionCount}>{filtered.length} playbooks</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={[styles.listContent, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.gold}
          />
        }
        renderItem={({ item, index }) => (
          <PlaybookCard
            title={item.title}
            subtitle={item.subtitle}
            category={item.category}
            price={item.price}
            creatorName={item.creatorName}
            creatorRole={item.creatorRole}
            verified={item.verified}
            yearsExperience={item.yearsExperience}
            purchaseCount={item.purchaseCount}
            rating={item.rating}
            coverGradient={item.coverGradient}
            isPurchased={purchasedIds.includes(item.id)}
            index={index}
            onPress={() => router.push({ pathname: '/playbook/[id]', params: { id: item.id } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.midnight,
  },
  listContent: {
    paddingBottom: 100,
  },
  headerContainer: {
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  brandName: {
    color: Colors.gold,
    fontSize: 28,
    fontFamily: 'PlayfairDisplay_700Bold',
    letterSpacing: 4,
  },
  brandTagline: {
    color: Colors.goldDim,
    fontSize: 12,
    fontFamily: 'PlayfairDisplay_700Bold',
    letterSpacing: 1.5,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  creditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.goldMuted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    gap: 5,
  },
  creditText: {
    color: Colors.gold,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.25)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.gold,
    gap: 3,
  },
  memberText: {
    color: Colors.gold,
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  categoriesContainer: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.whiteAlpha,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  categoryPillActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  categoryPillText: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  categoryPillTextActive: {
    color: Colors.midnight,
  },
  featuredBanner: {
    marginHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: 20,
  },
  bannerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bannerLeft: {
    flex: 1,
    marginRight: 16,
  },
  bannerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  bannerBadgeText: {
    color: Colors.gold,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  bannerTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: 4,
  },
  bannerSubtitle: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 17,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    color: Colors.cream,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  sectionCount: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  featuredSection: {
    marginTop: 18,
  },
  featuredSectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  featuredBadgeSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  featuredBadgeSmallText: {
    color: Colors.gold,
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  featuredSectionTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  expertsList: {
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 4,
  },
  recommendedSection: {
    marginTop: 18,
  },
  recommendedHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  recommendedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  recommendedBadgeText: {
    color: Colors.gold,
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  recommendedTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  recommendedList: {
    paddingHorizontal: 20,
    gap: 12,
    paddingBottom: 4,
  },
  recCard: {
    width: 200,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: Colors.midnightCard,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  recCardGradient: {
    padding: 14,
    minHeight: 100,
    justifyContent: 'space-between',
  },
  recCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  recCategoryText: {
    color: '#fff',
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'PlayfairDisplay_700Bold',
    lineHeight: 18,
    marginTop: 8,
  },
  recFooter: {
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recCreatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  recCreatorName: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  recPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  recPrice: {
    color: Colors.gold,
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  notifSection: {
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  notifBanner: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  notifGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  notifIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifContent: {
    flex: 1,
    gap: 2,
  },
  notifTitle: {
    color: Colors.gold,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  notifMessage: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});

const expertStyles = StyleSheet.create({
  card: {
    width: 150,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  cardGradient: {
    padding: 16,
    alignItems: 'center',
    minHeight: 190,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: Colors.goldBorder,
  },
  avatarText: {
    color: Colors.gold,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  name: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
    marginBottom: 3,
  },
  role: {
    color: Colors.creamDim,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 14,
    marginBottom: 8,
  },
  tagRow: {
    marginBottom: 6,
  },
  specialtyTag: {
    backgroundColor: Colors.goldMuted,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  specialtyText: {
    color: Colors.gold,
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  accoladeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  accoladeText: {
    color: Colors.goldLight,
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  verifiedText: {
    color: Colors.verified,
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
  },
});
