import React, { useState, useRef } from 'react';
import {
  StyleSheet, View, Text, ScrollView, TextInput, Pressable, Platform,
  StatusBar, KeyboardAvoidingView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import { useVault } from '@/lib/VaultContext';

const PRICE_OPTIONS = [5, 10, 15, 25, 35, 50];
const CATEGORY_OPTIONS = ['Medical', 'Career', 'Business', 'Finance', 'Legal', 'Education'];

export default function CreatorScreen() {
  const insets = useSafeAreaInsets();
  const { userPlaybooks, createPlaybook } = useVault();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPrice, setSelectedPrice] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  const totalEarnings = userPlaybooks.reduce((acc, p) => acc + p.earnings, 0);
  const totalSales = userPlaybooks.reduce((acc, p) => acc + p.salesCount, 0);

  const resetForm = () => {
    setTitle('');
    setSubtitle('');
    setContent('');
    setSelectedCategory('');
    setSelectedPrice(0);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !subtitle.trim() || !content.trim() || !selectedCategory || !selectedPrice) {
      Alert.alert('Incomplete', 'Please fill in all fields before publishing.');
      return;
    }
    setIsSubmitting(true);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await createPlaybook({
      title: title.trim(),
      subtitle: subtitle.trim(),
      category: selectedCategory,
      price: selectedPrice,
      content: content.trim(),
    });
    setIsSubmitting(false);
    resetForm();
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Published', 'Your intelligence playbook is now live.');
  };

  if (showForm) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={90}
        >
          <ScrollView
            contentContainerStyle={[
              styles.formContent,
              { paddingTop: insets.top + webTopInset + 12, paddingBottom: 120 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.formHeader}>
              <Pressable onPress={resetForm}>
                <Ionicons name="close" size={24} color={Colors.cream} />
              </Pressable>
              <Text style={styles.formHeaderTitle}>Create Playbook</Text>
              <View style={{ width: 24 }} />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Title</Text>
              <TextInput
                style={styles.formInput}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., The 72-Hour Post-Op Survival Guide"
                placeholderTextColor={Colors.creamDim}
                maxLength={100}
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Subtitle</Text>
              <TextInput
                style={styles.formInput}
                value={subtitle}
                onChangeText={setSubtitle}
                placeholder="What makes this intelligence unique?"
                placeholderTextColor={Colors.creamDim}
                maxLength={120}
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Category</Text>
              <View style={styles.optionsRow}>
                {CATEGORY_OPTIONS.map(cat => (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      setSelectedCategory(cat);
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                    }}
                    style={[
                      styles.optionChip,
                      selectedCategory === cat && styles.optionChipActive,
                    ]}
                  >
                    <Text style={[
                      styles.optionChipText,
                      selectedCategory === cat && styles.optionChipTextActive,
                    ]}>
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Price (Gold Credits)</Text>
              <View style={styles.optionsRow}>
                {PRICE_OPTIONS.map(price => (
                  <Pressable
                    key={price}
                    onPress={() => {
                      setSelectedPrice(price);
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                    }}
                    style={[
                      styles.priceChip,
                      selectedPrice === price && styles.priceChipActive,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="circle-multiple"
                      size={12}
                      color={selectedPrice === price ? Colors.midnight : Colors.gold}
                    />
                    <Text style={[
                      styles.priceChipText,
                      selectedPrice === price && styles.priceChipTextActive,
                    ]}>
                      {price}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Intelligence Content</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                value={content}
                onChangeText={setContent}
                placeholder="Share your deep expertise. Be specific, actionable, and detailed..."
                placeholderTextColor={Colors.creamDim}
                multiline
                textAlignVertical="top"
              />
            </View>

            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && { opacity: 0.85 },
                isSubmitting && { opacity: 0.5 },
              ]}
            >
              <LinearGradient
                colors={[Colors.gold, Colors.goldDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitButtonGradient}
              >
                <MaterialCommunityIcons name="rocket-launch" size={20} color={Colors.midnight} />
                <Text style={styles.submitButtonText}>
                  {isSubmitting ? 'Publishing...' : 'Publish Playbook'}
                </Text>
              </LinearGradient>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + webTopInset + 12, paddingBottom: 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(500)}>
          <Text style={styles.headerTitle}>Creator Lab</Text>
          <Text style={styles.headerSubtitle}>Build & monetize your expertise</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.earningsCard}>
          <LinearGradient
            colors={[Colors.goldMuted, 'rgba(212,175,55,0.05)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.earningsGradient}
          >
            <View style={styles.earningsRow}>
              <View style={styles.earningItem}>
                <Text style={styles.earningValue}>{totalEarnings}</Text>
                <Text style={styles.earningLabel}>Credits Earned</Text>
              </View>
              <View style={styles.earningDivider} />
              <View style={styles.earningItem}>
                <Text style={styles.earningValue}>{totalSales}</Text>
                <Text style={styles.earningLabel}>Total Sales</Text>
              </View>
              <View style={styles.earningDivider} />
              <View style={styles.earningItem}>
                <Text style={styles.earningValue}>{userPlaybooks.length}</Text>
                <Text style={styles.earningLabel}>Published</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(500)}>
          <Pressable
            onPress={() => {
              setShowTools(!showTools);
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={({ pressed }) => [
              styles.toolsHeader,
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.toolsHeaderLeft}>
              <Ionicons name="construct" size={18} color={Colors.gold} />
              <Text style={styles.toolsHeaderText}>Creator Tools</Text>
            </View>
            <Ionicons
              name={showTools ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.creamDim}
            />
          </Pressable>
          {showTools && (
            <View style={styles.toolsContent}>
              <Pressable
                onPress={() => {
                  setShowForm(true);
                  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }}
                style={({ pressed }) => [
                  styles.toolItem,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={styles.toolItemIcon}>
                  <Ionicons name="add-circle" size={20} color={Colors.gold} />
                </View>
                <View style={styles.toolItemText}>
                  <Text style={styles.toolItemTitle}>Create New Playbook</Text>
                  <Text style={styles.toolItemSubtitle}>Publish your expertise to the marketplace</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.creamDim} />
              </Pressable>
              <Pressable
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={({ pressed }) => [
                  styles.toolItem,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={styles.toolItemIcon}>
                  <Ionicons name="analytics" size={20} color={Colors.gold} />
                </View>
                <View style={styles.toolItemText}>
                  <Text style={styles.toolItemTitle}>Analytics Dashboard</Text>
                  <Text style={styles.toolItemSubtitle}>Track performance & engagement</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={Colors.creamDim} />
              </Pressable>
            </View>
          )}
        </Animated.View>

        {userPlaybooks.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(500)}>
            <Text style={styles.sectionTitle}>Your Playbooks</Text>
            {userPlaybooks.map((pb, index) => (
              <Animated.View key={pb.id} entering={FadeInDown.delay(index * 60).duration(400)}>
                <View style={styles.playbookListItem}>
                  <View style={styles.playbookListLeft}>
                    <Text style={styles.playbookListCategory}>{pb.category}</Text>
                    <Text style={styles.playbookListTitle} numberOfLines={1}>{pb.title}</Text>
                    <View style={styles.playbookListMeta}>
                      <MaterialCommunityIcons name="circle-multiple" size={12} color={Colors.gold} />
                      <Text style={styles.playbookListPrice}>{pb.price} credits</Text>
                      <View style={styles.metaDot} />
                      <Text style={styles.playbookListSales}>{pb.salesCount} sales</Text>
                    </View>
                  </View>
                  <View style={styles.playbookListEarnings}>
                    <Text style={styles.earningAmount}>{pb.earnings}</Text>
                    <Text style={styles.earningDesc}>earned</Text>
                  </View>
                </View>
              </Animated.View>
            ))}
          </Animated.View>
        )}

        {userPlaybooks.length === 0 && (
          <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.emptyCreator}>
            <Feather name="edit-3" size={44} color={Colors.creamDim} />
            <Text style={styles.emptyCreatorTitle}>Share Your Expertise</Text>
            <Text style={styles.emptyCreatorSubtitle}>
              Create your first playbook and start earning Gold Credits from your hard-won knowledge
            </Text>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(400).duration(400)}>
          <Pressable
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/apply');
            }}
            style={({ pressed }) => [
              styles.applyLink,
              pressed && { opacity: 0.85 },
            ]}
            testID="creator-apply-link"
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.12)', 'rgba(212,175,55,0.04)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.applyLinkGradient}
            >
              <View style={styles.applyLinkIcon}>
                <Ionicons name="diamond" size={18} color={Colors.gold} />
              </View>
              <View style={styles.applyLinkTextWrap}>
                <Text style={styles.applyLinkTitle}>Apply as Creator</Text>
                <Text style={styles.applyLinkSubtitle}>Join the top 5% of expert intelligence</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.gold} />
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <Pressable
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/terms');
            }}
            style={({ pressed }) => [
              styles.termsLink,
              pressed && { opacity: 0.7 },
            ]}
          >
            <MaterialCommunityIcons name="file-document-outline" size={16} color={Colors.creamDim} />
            <Text style={styles.termsLinkText}>Terms of Service & Revenue Agreement</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.creamDim} />
          </Pressable>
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
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
  },
  formContent: {
    paddingHorizontal: 20,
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
    marginBottom: 20,
  },
  earningsCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  earningsGradient: {
    padding: 20,
  },
  earningsRow: {
    flexDirection: 'row',
  },
  earningItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  earningValue: {
    color: Colors.gold,
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
  },
  earningLabel: {
    color: Colors.creamDim,
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  earningDivider: {
    width: 1,
    backgroundColor: Colors.glassBorder,
  },
  toolsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  toolsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toolsHeaderText: {
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  toolsContent: {
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    marginBottom: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  toolItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glassBorder,
  },
  toolItemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolItemText: {
    flex: 1,
    gap: 2,
  },
  toolItemTitle: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  toolItemSubtitle: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  sectionTitle: {
    color: Colors.cream,
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 14,
  },
  playbookListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.midnightCard,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  playbookListLeft: {
    flex: 1,
    gap: 3,
  },
  playbookListCategory: {
    color: Colors.gold,
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  playbookListTitle: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  playbookListMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  playbookListPrice: {
    color: Colors.goldLight,
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.creamDim,
    opacity: 0.4,
  },
  playbookListSales: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  playbookListEarnings: {
    alignItems: 'center',
    marginLeft: 12,
  },
  earningAmount: {
    color: Colors.gold,
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  earningDesc: {
    color: Colors.creamDim,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
  emptyCreator: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyCreatorTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'PlayfairDisplay_700Bold',
  },
  emptyCreatorSubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    maxWidth: 260,
    lineHeight: 18,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  formHeaderTitle: {
    color: Colors.cream,
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  formSection: {
    marginBottom: 20,
    gap: 8,
  },
  formLabel: {
    color: Colors.gold,
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  formInput: {
    backgroundColor: Colors.midnightCard,
    borderRadius: 12,
    padding: 14,
    color: Colors.cream,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  formTextArea: {
    minHeight: 160,
    textAlignVertical: 'top',
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.whiteAlpha,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  optionChipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  optionChipText: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  optionChipTextActive: {
    color: Colors.midnight,
  },
  priceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.whiteAlpha,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  priceChipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  priceChipText: {
    color: Colors.gold,
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  priceChipTextActive: {
    color: Colors.midnight,
  },
  submitButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitButtonText: {
    color: Colors.midnight,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  applyLink: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  applyLinkGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  applyLinkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.goldMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyLinkTextWrap: {
    flex: 1,
    gap: 2,
  },
  applyLinkTitle: {
    color: Colors.gold,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  applyLinkSubtitle: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  termsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.whiteAlpha,
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  termsLinkText: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
});
