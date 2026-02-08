import React, { useState, useEffect } from 'react';
import {
  StyleSheet, View, Text, ScrollView, TextInput, Pressable, Platform,
  StatusBar, KeyboardAvoidingView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { router } from 'expo-router';
import Colors from '@/constants/colors';
import {
  getCreatorApplication, submitCreatorApplication,
  type CreatorApplication,
} from '@/lib/store';

const EXPERTISE_OPTIONS = ['Medical', 'Career', 'Business', 'Finance', 'Legal', 'Education', 'Technology', 'Other'];

export default function ApplyScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === 'web' ? 67 : 0;
  const webBottomInset = Platform.OS === 'web' ? 34 : 0;

  const [existingApp, setExistingApp] = useState<CreatorApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [expertise, setExpertise] = useState('');
  const [yearsExperience, setYearsExperience] = useState('');
  const [credentials, setCredentials] = useState('');
  const [playbookTeaser, setPlaybookTeaser] = useState('');
  const [linkedIn, setLinkedIn] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      const app = await getCreatorApplication();
      setExistingApp(app);
      setLoading(false);
    })();
  }, []);

  const handleSubmit = async () => {
    if (!fullName.trim() || !email.trim() || !expertise || !yearsExperience.trim() || !credentials.trim() || !playbookTeaser.trim()) {
      Alert.alert('Incomplete Application', 'All fields except LinkedIn are required to apply.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    setIsSubmitting(true);
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const app = await submitCreatorApplication({
      fullName: fullName.trim(),
      email: email.trim(),
      expertise,
      yearsExperience: yearsExperience.trim(),
      credentials: credentials.trim(),
      playbookTeaser: playbookTeaser.trim(),
      linkedIn: linkedIn.trim() || undefined,
    });

    setExistingApp(app);
    setIsSubmitting(false);
    setShowSuccess(true);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
      </View>
    );
  }

  if (showSuccess || existingApp) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + webTopInset + 12, paddingBottom: 60 + webBottomInset },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()} style={styles.backButton} testID="apply-back">
            <Ionicons name="chevron-back" size={24} color={Colors.cream} />
          </Pressable>

          <Animated.View entering={FadeIn.duration(600)} style={styles.successContainer}>
            <LinearGradient
              colors={[Colors.goldMuted, 'rgba(212,175,55,0.03)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.successCard}
            >
              <View style={styles.successIconWrap}>
                <LinearGradient
                  colors={[Colors.gold, Colors.goldDim]}
                  style={styles.successIconGradient}
                >
                  <Ionicons name="shield-checkmark" size={36} color={Colors.midnight} />
                </LinearGradient>
              </View>
              <Text style={styles.successTitle}>Application Under Review</Text>
              <Text style={styles.successSubtitle}>
                Your expertise is being evaluated for Vaulted's top 5% intelligence slots. Our curation team reviews every application to maintain the platform's prestige.
              </Text>

              <View style={styles.statusTimeline}>
                <View style={styles.timelineItem}>
                  <View style={[styles.timelineDot, styles.timelineDotActive]} />
                  <View style={styles.timelineTextWrap}>
                    <Text style={styles.timelineLabel}>Application Received</Text>
                    <Text style={styles.timelineDate}>
                      {existingApp ? new Date(existingApp.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Just now'}
                    </Text>
                  </View>
                </View>
                <View style={styles.timelineConnector} />
                <View style={styles.timelineItem}>
                  <View style={[styles.timelineDot, styles.timelineDotPending]} />
                  <View style={styles.timelineTextWrap}>
                    <Text style={styles.timelineLabel}>Expertise Verification</Text>
                    <Text style={styles.timelineDateDim}>In progress</Text>
                  </View>
                </View>
                <View style={styles.timelineConnector} />
                <View style={styles.timelineItem}>
                  <View style={styles.timelineDot} />
                  <View style={styles.timelineTextWrap}>
                    <Text style={styles.timelineLabelDim}>Curation Decision</Text>
                    <Text style={styles.timelineDateDim}>Pending</Text>
                  </View>
                </View>
              </View>

              <View style={styles.infoBox}>
                <Feather name="info" size={14} color={Colors.gold} />
                <Text style={styles.infoText}>
                  Approved creators gain immediate access to publish Playbooks and earn 80% of every sale through Stripe Connect payouts.
                </Text>
              </View>
            </LinearGradient>
          </Animated.View>
        </ScrollView>
      </View>
    );
  }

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
            styles.scrollContent,
            { paddingTop: insets.top + webTopInset + 12, paddingBottom: 60 + webBottomInset },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()} style={styles.backButton} testID="apply-back-form">
            <Ionicons name="chevron-back" size={24} color={Colors.cream} />
          </Pressable>

          <Animated.View entering={FadeIn.duration(500)}>
            <View style={styles.headerBadge}>
              <Ionicons name="diamond" size={12} color={Colors.gold} />
              <Text style={styles.headerBadgeText}>EXCLUSIVE PROGRAM</Text>
            </View>
            <Text style={styles.headerTitle}>Creator Application</Text>
            <Text style={styles.headerSubtitle}>
              Apply to join Vaulted's curated network of elite experts. We accept fewer than 5% of applicants to ensure only the highest-caliber intelligence reaches our members.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.requirementsCard}>
            <LinearGradient
              colors={['rgba(212,175,55,0.08)', 'rgba(212,175,55,0.02)']}
              style={styles.requirementsGradient}
            >
              <Text style={styles.requirementsTitle}>What We Look For</Text>
              <View style={styles.requirementRow}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.gold} />
                <Text style={styles.requirementText}>Deep, specialized expertise not found elsewhere</Text>
              </View>
              <View style={styles.requirementRow}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.gold} />
                <Text style={styles.requirementText}>Verifiable credentials and real-world experience</Text>
              </View>
              <View style={styles.requirementRow}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.gold} />
                <Text style={styles.requirementText}>Actionable intelligence people will pay for</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(400)}>
            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Full Name</Text>
              <TextInput
                style={styles.formInput}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your professional name"
                placeholderTextColor={Colors.creamDim}
                testID="apply-name"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Email</Text>
              <TextInput
                style={styles.formInput}
                value={email}
                onChangeText={setEmail}
                placeholder="your@email.com"
                placeholderTextColor={Colors.creamDim}
                keyboardType="email-address"
                autoCapitalize="none"
                testID="apply-email"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Area of Expertise</Text>
              <View style={styles.optionsRow}>
                {EXPERTISE_OPTIONS.map(opt => (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      setExpertise(opt);
                      if (Platform.OS !== 'web') Haptics.selectionAsync();
                    }}
                    style={[
                      styles.optionChip,
                      expertise === opt && styles.optionChipActive,
                    ]}
                  >
                    <Text style={[
                      styles.optionChipText,
                      expertise === opt && styles.optionChipTextActive,
                    ]}>
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Years of Experience</Text>
              <TextInput
                style={styles.formInput}
                value={yearsExperience}
                onChangeText={setYearsExperience}
                placeholder="e.g., 12 years in emergency medicine"
                placeholderTextColor={Colors.creamDim}
                testID="apply-years"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Credentials & Background</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                value={credentials}
                onChangeText={setCredentials}
                placeholder="Certifications, degrees, notable positions, publications..."
                placeholderTextColor={Colors.creamDim}
                multiline
                textAlignVertical="top"
                testID="apply-credentials"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>Insider Intelligence Teaser</Text>
              <Text style={styles.formHint}>
                Give us a preview of the exclusive knowledge you'd share. What can you teach that people can't find on Google or TikTok?
              </Text>
              <TextInput
                style={[styles.formInput, styles.formTextAreaLarge]}
                value={playbookTeaser}
                onChangeText={setPlaybookTeaser}
                placeholder="e.g., In 14 years as an ICU nurse, I've developed a 72-hour recovery protocol that reduces complications by 40%. Most patients make critical mistakes in the first 6 hours..."
                placeholderTextColor={Colors.creamDim}
                multiline
                textAlignVertical="top"
                testID="apply-teaser"
              />
            </View>

            <View style={styles.formSection}>
              <Text style={styles.formLabel}>LinkedIn Profile (Optional)</Text>
              <TextInput
                style={styles.formInput}
                value={linkedIn}
                onChangeText={setLinkedIn}
                placeholder="linkedin.com/in/yourprofile"
                placeholderTextColor={Colors.creamDim}
                autoCapitalize="none"
                testID="apply-linkedin"
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(400)}>
            <Pressable
              onPress={handleSubmit}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && { opacity: 0.85 },
                isSubmitting && { opacity: 0.5 },
              ]}
              testID="apply-submit"
            >
              <LinearGradient
                colors={[Colors.gold, Colors.goldDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.submitGradient}
              >
                <Ionicons name="shield-checkmark" size={20} color={Colors.midnight} />
                <Text style={styles.submitText}>
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Text>
              </LinearGradient>
            </Pressable>

            <Text style={styles.disclaimerText}>
              By submitting, you agree to Vaulted's Terms of Service including the 20% platform commission on all Playbook sales.
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    marginBottom: 8,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  headerBadgeText: {
    color: Colors.gold,
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 2,
  },
  headerTitle: {
    color: Colors.gold,
    fontSize: 26,
    fontFamily: 'PlayfairDisplay_700Bold',
    marginBottom: 8,
  },
  headerSubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    lineHeight: 19,
    marginBottom: 20,
  },
  requirementsCard: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  requirementsGradient: {
    padding: 18,
    gap: 12,
  },
  requirementsTitle: {
    color: Colors.cream,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  requirementText: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    lineHeight: 18,
  },
  formSection: {
    marginBottom: 18,
    gap: 7,
  },
  formLabel: {
    color: Colors.gold,
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  formHint: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    lineHeight: 17,
    opacity: 0.7,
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
    minHeight: 100,
    textAlignVertical: 'top',
  },
  formTextAreaLarge: {
    minHeight: 140,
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
  submitButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  submitText: {
    color: Colors.midnight,
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  disclaimerText: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginTop: 14,
    opacity: 0.6,
    lineHeight: 16,
  },
  successContainer: {
    marginTop: 20,
  },
  successCard: {
    borderRadius: 18,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
  },
  successIconWrap: {
    marginBottom: 20,
  },
  successIconGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    color: Colors.cream,
    fontSize: 22,
    fontFamily: 'PlayfairDisplay_700Bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  successSubtitle: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 28,
  },
  statusTimeline: {
    width: '100%',
    paddingHorizontal: 8,
    marginBottom: 24,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  timelineDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.whiteAlpha15,
    borderWidth: 2,
    borderColor: Colors.glassBorder,
  },
  timelineDotActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  timelineDotPending: {
    backgroundColor: 'transparent',
    borderColor: Colors.gold,
  },
  timelineConnector: {
    width: 2,
    height: 20,
    backgroundColor: Colors.glassBorder,
    marginLeft: 6,
  },
  timelineTextWrap: {
    flex: 1,
  },
  timelineLabel: {
    color: Colors.cream,
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  timelineLabelDim: {
    color: Colors.creamDim,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  timelineDate: {
    color: Colors.gold,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
  },
  timelineDateDim: {
    color: Colors.creamDim,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 1,
    opacity: 0.6,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.whiteAlpha,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    width: '100%',
  },
  infoText: {
    color: Colors.creamDim,
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    flex: 1,
    lineHeight: 17,
  },
});
