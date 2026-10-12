import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  Crown,
  Check,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  Ban,
  RotateCcw,
  ExternalLink,
} from 'lucide-react-native';
import { TRANSLATIONS, LanguageCode } from '../i18n/translations';
import {
  purchaseSubscription,
  restoreSubscription,
  SUBSCRIPTION_PACKAGES,
  IS_MOCK_STORE_MODE,
} from '../services/subscriptionService';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTier?: 'free' | 'pro';
  selectedLanguage?: string;
  userId?: string;
  onUpdateTier: (tier: 'free' | 'pro', cycle?: 'monthly' | 'yearly') => Promise<void> | void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  currentTier = 'free',
  selectedLanguage = 'en',
  userId,
  onUpdateTier,
}) => {
  const [selectedTier, setSelectedTier] = useState<'free' | 'pro'>(currentTier);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);

  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const isPro = currentTier === 'pro';

  useEffect(() => {
    if (isOpen) {
      setSelectedTier(currentTier);
    }
  }, [isOpen, currentTier]);

  const handleSelectTier = async (tier: 'free' | 'pro') => {
    if (tier === currentTier) {
      onClose();
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsProcessing(true);

    try {
      if (tier === 'pro') {
        const result = await purchaseSubscription(billingCycle, userId);
        if (!result.success) {
          setIsProcessing(false);
          return;
        }
        await onUpdateTier('pro', billingCycle);
        setSelectedTier('pro');
      } else {
        await onUpdateTier('free');
        setSelectedTier('free');
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      Alert.alert(
        tier === 'pro'
          ? (langKey === 'bn' ? 'ভলটিক্স প্রো ভিআইপি সক্রিয়! 👑' : 'Voultix Pro VIP Activated! 👑')
          : (langKey === 'bn' ? 'ফ্রি স্টার্টার প্ল্যান সক্রিয়' : 'Standard Tier Active'),
        tier === 'pro'
          ? (langKey === 'bn'
              ? 'সকল অ্যাডমব বিজ্ঞাপন সরানো হয়েছে। আপনার আনলিমিটেড এআই ও ক্লাউড সিঙ্ক সক্রিয়।'
              : 'All Google AdMob ads are now removed. Unlimited AI receipt scanning and cloud sync are active across all devices.')
          : (langKey === 'bn'
              ? 'ফ্রি প্ল্যানে ফিরে যাওয়া হয়েছে।'
              : 'Reverted to the Free Starter plan with AdMob sponsorship.'),
        [{ text: langKey === 'bn' ? 'ঠিক আছে' : 'Continue', onPress: onClose }]
      );
    } catch {
      Alert.alert(
        langKey === 'bn' ? 'ত্রুটি' : 'Error',
        langKey === 'bn' ? 'সাবস্ক্রিপশন প্ল্যান আপডেট করা যায়নি।' : 'Could not update subscription plan.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    try {
      const res = await restoreSubscription(currentTier);
      if (res.isPro && currentTier !== 'pro') {
        await onUpdateTier('pro', 'yearly');
        setSelectedTier('pro');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const proFeatures = [
    langKey === 'bn' ? '১০০% বিজ্ঞাপন মুক্ত (সকল অ্যাডমব বিজ্ঞাপন বন্ধ)' : '100% Ad-Free (Disables all Google AdMob ads)',
    langKey === 'bn' ? 'আনলিমিটেড জেমিনাই ২.৫ ফ্ল্যাশ ভিশন রসিদ ও ওআরসি স্ক্যানার' : 'Unlimited Gemini 2.5 Flash Vision Multimodal OCR',
    langKey === 'bn' ? 'ক্লায়েন্ট-সাইড ফেস বায়োমেট্রিক ও ভল্ট সুরক্ষা' : 'Client-side zero-trust face biometrics & PIN gate',
    langKey === 'bn' ? 'স্বয়ংক্রিয় ৫০/৩০/২০ এআই বাজেট ভারসাম্য' : 'Autonomous 50/30/20 & 70/20/10 AI rebalancer',
    langKey === 'bn' ? 'রিয়েল-টাইম ক্যাশ রানওয়ে সিমুলেশন ও প্রজেকশন' : 'Emergency Runway real-time predictor & simulation',
    langKey === 'bn' ? 'সীমাহীন অ্যাকাউন্ট, ক্রেডিট কার্ড ও ঋণ ট্র্যাকিং' : 'Unlimited accounts, cards, bank loans & receivables',
    langKey === 'bn' ? 'রিয়েল-টাইম ফায়ারবেস ক্লাউড দ্বিমুখী সিঙ্ক' : 'Cross-device real-time Firebase cloud synchronization',
  ];

  const freeFeatures = [
    langKey === 'bn' ? 'অ্যাডমব স্পন্সরকৃত ইন্টারফেস (ব্যানার ও বিজ্ঞাপন)' : 'AdMob Sponsored Interface (Banners & Promos)',
    langKey === 'bn' ? 'সাধারণ খরচ ও আয়ের খাতা' : 'Standard expense & income transaction logging',
    langKey === 'bn' ? 'বেসিক বাজেট সামারি' : 'Basic category summaries & manual budgets',
    langKey === 'bn' ? 'সীমিত ব্যাংক অ্যাকাউন্ট ও কার্ড' : 'Single bank account & card support',
  ];

  return (
    <Modal visible={isOpen} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.crownCircle}>
                <Crown size={22} color="#F59E0B" />
              </View>
              <View>
                <Text style={styles.headerTitle}>
                  {langKey === 'bn' ? 'ভলটিক্স সদস্যপদ প্ল্যান' : 'Voultix Membership Plans'}
                </Text>
                <Text style={styles.headerSub}>
                  {langKey === 'bn' ? 'স্বয়ংক্রিয় আর্থিক বুদ্ধিমত্তা ও অ্যাড-মুক্ত অভিজ্ঞতা' : 'Autonomous financial intelligence & ad-free experience'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Billing Cycle Switcher */}
          <View style={styles.billingRow}>
            <TouchableOpacity
              style={[styles.billingBtn, billingCycle === 'monthly' && styles.billingBtnActive]}
              onPress={() => setBillingCycle('monthly')}
              activeOpacity={0.8}
            >
              <Text style={[styles.billingText, billingCycle === 'monthly' && styles.billingTextActive]}>
                {langKey === 'bn' ? 'মাসিক ($৯.৯৯)' : 'Monthly ($9.99/mo)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.billingBtn, billingCycle === 'yearly' && styles.billingBtnActive]}
              onPress={() => setBillingCycle('yearly')}
              activeOpacity={0.8}
            >
              <Text style={[styles.billingText, billingCycle === 'yearly' && styles.billingTextActive]}>
                {langKey === 'bn' ? 'বার্ষিক ($৭৯.৯৯/বছর)' : 'Annual ($79.99/yr)'}
              </Text>
              <View style={styles.savePill}>
                <Text style={styles.savePillText}>-33%</Text>
              </View>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollBody}>
            {/* Pro Plan Card */}
            <View style={styles.planCardPro}>
              <View style={styles.popularBadge}>
                <Sparkles size={11} color="#020617" />
                <Text style={styles.popularBadgeText}>
                  {langKey === 'bn' ? '১০০% বিজ্ঞাপন মুক্ত • এআই গার্ডিয়ান' : '100% AD-FREE • RECOMMENDED'}
                </Text>
              </View>

              <View style={styles.planHeaderRow}>
                <View>
                  <Text style={styles.planTitlePro}>Voultix Pro VIP</Text>
                  <Text style={styles.planSubPro}>
                    {langKey === 'bn' ? 'সম্পূর্ণ স্বয়ংক্রিয় আর্থিক বর্ম' : 'Complete Autonomous Financial Armor'}
                  </Text>
                </View>
                <View style={styles.priceCol}>
                  <Text style={styles.pricePro}>
                    {billingCycle === 'monthly' ? '$9.99' : '$6.66'}
                  </Text>
                  <Text style={styles.pricePeriod}>
                    {langKey === 'bn' ? '/ মাস' : '/ month'}
                  </Text>
                </View>
              </View>

              {/* Ad-Free Banner Feature Highlight */}
              <View style={styles.adFreeBannerStrip}>
                <Ban size={14} color="#10B981" />
                <Text style={styles.adFreeBannerText}>
                  {langKey === 'bn'
                    ? '১০০% বিজ্ঞাপন মুক্ত: অ্যাডমব ব্যানার ও বিজ্ঞাপন বন্ধ'
                    : 'Zero Ads Guarantee: Automatically removes all AdMob ads'}
                </Text>
              </View>

              <View style={styles.featuresList}>
                {proFeatures.map((feat, idx) => (
                  <View key={idx} style={styles.featRow}>
                    <View style={styles.checkCirclePro}>
                      <Check size={12} color="#10B981" />
                    </View>
                    <Text style={styles.featTextPro}>{feat}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.selectBtnPro,
                  isPro && styles.selectBtnCurrent,
                ]}
                onPress={() => handleSelectTier('pro')}
                disabled={isProcessing}
                activeOpacity={0.85}
              >
                <Crown size={16} color={isPro ? '#10B981' : '#020617'} />
                <Text
                  style={[
                    styles.selectBtnProText,
                    isPro && { color: '#10B981' },
                  ]}
                >
                  {isPro
                    ? (langKey === 'bn' ? 'বর্তমান সক্রিয় প্ল্যান' : 'Current Active Plan')
                    : (langKey === 'bn' ? 'প্রো ভিআইপি-তে আপগ্রেড করুন' : 'Upgrade to Pro VIP (Ad-Free)')}
                </Text>
                {!isPro && <ArrowRight size={16} color="#020617" />}
              </TouchableOpacity>
            </View>

            {/* Free Plan Card */}
            <View style={styles.planCardFree}>
              <View style={styles.planHeaderRow}>
                <View>
                  <Text style={styles.planTitleFree}>Free Starter</Text>
                  <Text style={styles.planSubFree}>
                    {langKey === 'bn' ? 'অ্যাডমব স্পন্সরশিপ সহ সাধারণ ট্র্যাকিং' : 'Manual Tracking with AdMob Sponsorship'}
                  </Text>
                </View>
                <View style={styles.priceCol}>
                  <Text style={styles.priceFree}>$0</Text>
                  <Text style={styles.pricePeriod}>
                    {langKey === 'bn' ? '/ চিরকাল' : '/ forever'}
                  </Text>
                </View>
              </View>

              <View style={styles.featuresList}>
                {freeFeatures.map((feat, idx) => (
                  <View key={idx} style={styles.featRow}>
                    <View style={styles.checkCircleFree}>
                      <Check size={12} color="#64748B" />
                    </View>
                    <Text style={styles.featTextFree}>{feat}</Text>
                  </View>
                ))}
              </View>

              {isPro && (
                <TouchableOpacity
                  style={styles.selectBtnFree}
                  onPress={() => handleSelectTier('free')}
                  disabled={isProcessing}
                  activeOpacity={0.8}
                >
                  <Text style={styles.selectBtnFreeText}>
                    {langKey === 'bn' ? 'ফ্রি প্ল্যানে ফিরে যান' : 'Downgrade to Free Starter'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* StoreKit Compliance: Restore Purchases & Legal Disclaimers */}
            <View style={styles.complianceSection}>
              {IS_MOCK_STORE_MODE && (
                <View style={styles.mockBadgeRow}>
                  <ShieldCheck size={13} color="#38BDF8" />
                  <Text style={styles.mockBadgeText}>
                    SANDBOX STORE SIMULATION • NO DEVELOPER ACCOUNT NEEDED
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.restoreBtn}
                onPress={handleRestore}
                disabled={isProcessing}
                activeOpacity={0.7}
              >
                <RotateCcw size={14} color="#94A3B8" />
                <Text style={styles.restoreBtnText}>
                  {langKey === 'bn' ? 'কেনাকাটা পুনরুদ্ধার করুন' : 'Restore Previous Purchases'}
                </Text>
              </TouchableOpacity>

              <Text style={styles.disclaimerText}>
                {langKey === 'bn'
                  ? 'ক্রয় নিশ্চিতকরণের পরে আপনার অ্যাপল আইডি বা গুগল অ্যাকাউন্টে চার্জ করা হবে। সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে পুনর্নবীকরণ হয়।'
                  : 'Recurring billing. Subscriptions renew automatically unless canceled at least 24 hours before the end of the period. Manage or cancel anytime.'}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: '#1E293B',
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  crownCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  headerSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#020617',
  },
  billingRow: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 14,
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 6,
    padding: 4,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  billingBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
    gap: 6,
  },
  billingBtnActive: {
    backgroundColor: '#1E293B',
  },
  billingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  billingTextActive: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  savePill: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  savePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#10B981',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  planCardPro: {
    backgroundColor: '#0B132B',
    borderRadius: 20,
    padding: 18,
    borderWidth: 2,
    borderColor: '#F59E0B',
    marginBottom: 16,
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    left: 20,
    backgroundColor: '#F59E0B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  popularBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#020617',
    letterSpacing: 0.5,
  },
  planHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 6,
    marginBottom: 12,
  },
  planTitlePro: {
    fontSize: 18,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  planSubPro: {
    fontSize: 11,
    color: '#F59E0B',
    fontWeight: '600',
    marginTop: 2,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  pricePro: {
    fontSize: 24,
    fontWeight: '900',
    color: '#F8FAFC',
  },
  pricePeriod: {
    fontSize: 10,
    color: '#64748B',
  },
  adFreeBannerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  adFreeBannerText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  featuresList: {
    gap: 10,
    marginBottom: 18,
  },
  featRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkCirclePro: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featTextPro: {
    fontSize: 12,
    color: '#E2E8F0',
    flex: 1,
  },
  selectBtnPro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F59E0B',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  selectBtnCurrent: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  selectBtnProText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#020617',
  },
  planCardFree: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  planTitleFree: {
    fontSize: 16,
    fontWeight: '800',
    color: '#94A3B8',
  },
  planSubFree: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  priceFree: {
    fontSize: 22,
    fontWeight: '900',
    color: '#94A3B8',
  },
  checkCircleFree: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featTextFree: {
    fontSize: 12,
    color: '#94A3B8',
    flex: 1,
  },
  selectBtnFree: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 10,
  },
  selectBtnFreeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
  },
  complianceSection: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
    marginTop: 4,
  },
  mockBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  mockBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#38BDF8',
    letterSpacing: 0.5,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  restoreBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
    textDecorationLine: 'underline',
  },
  disclaimerText: {
    fontSize: 10,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 14,
    paddingHorizontal: 10,
  },
});
