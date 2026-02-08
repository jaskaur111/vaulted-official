import React from 'react';
import { StyleSheet, View, Text, Pressable, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';

interface PlaybookCardProps {
  title: string;
  subtitle: string;
  category: string;
  price: number;
  creatorName: string;
  creatorRole: string;
  verified: boolean;
  yearsExperience: number;
  purchaseCount: number;
  rating: number;
  coverGradient: [string, string];
  isPurchased: boolean;
  index: number;
  onPress: () => void;
}

export default function PlaybookCard({
  title, subtitle, category, price, creatorName, creatorRole,
  verified, yearsExperience, purchaseCount, rating,
  coverGradient, isPurchased, index, onPress,
}: PlaybookCardProps) {
  const handlePress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 80).duration(500).springify()}>
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.card,
          pressed && styles.cardPressed,
        ]}
      >
        <LinearGradient
          colors={[coverGradient[0], coverGradient[1]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.topRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{category}</Text>
            </View>
            {isPurchased ? (
              <View style={styles.unlockedBadge}>
                <Ionicons name="lock-open" size={12} color={Colors.gold} />
                <Text style={styles.unlockedText}>Unlocked</Text>
              </View>
            ) : (
              <View style={styles.priceBadge}>
                <MaterialCommunityIcons name="circle-multiple" size={14} color={Colors.gold} />
                <Text style={styles.priceText}>{price}</Text>
              </View>
            )}
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.title} numberOfLines={2}>{title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text>
          </View>
        </LinearGradient>

        <View style={styles.footer}>
          <View style={styles.creatorRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{creatorName.charAt(0)}</Text>
            </View>
            <View style={styles.creatorInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.creatorName} numberOfLines={1}>{creatorName}</Text>
                {verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="shield-checkmark" size={11} color={Colors.gold} />
                    <Text style={styles.verifiedText}>VERIFIED</Text>
                  </View>
                )}
              </View>
              <Text style={styles.creatorRole} numberOfLines={1}>{creatorRole}</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Ionicons name="star" size={12} color={Colors.gold} />
              <Text style={styles.statText}>{rating}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Ionicons name="people" size={12} color={Colors.creamDim} />
              <Text style={styles.statText}>{purchaseCount.toLocaleString()}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Ionicons name="time" size={12} color={Colors.creamDim} />
              <Text style={styles.statText}>{yearsExperience}yr exp</Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.midnightCard,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  gradient: {
    padding: 20,
    minHeight: 160,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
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
  priceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  priceText: {
    color: Colors.gold,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  unlockedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  unlockedText: {
    color: Colors.gold,
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  cardContent: {
    marginTop: 16,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontFamily: 'PlayfairDisplay_700Bold',
    lineHeight: 26,
    marginBottom: 6,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  footer: {
    padding: 16,
    gap: 12,
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.goldMuted,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: Colors.gold,
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  creatorInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  creatorName: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.goldMuted,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  verifiedText: {
    color: Colors.gold,
    fontSize: 8,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
  },
  creatorRole: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  statDivider: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.creamDim,
    opacity: 0.4,
  },
});
