import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Crown, Sparkles, ExternalLink, ShieldCheck, X } from 'lucide-react-native';
import {
  getAdMobConfig,
  recordAdImpression,
  recordAdClick,
} from '../services/admob';
import { TRANSLATIONS, LanguageCode } from '../i18n/translations';

interface AdMobBannerProps {
  userTier?: 'free' | 'pro';
  onUpgradePress?: () => void;
  onUpgradeClick?: () => void;
  selectedLanguage?: string;
  placement?: string;
  style?: any;
}

export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  userTier = 'free',
  onUpgradePress,
  onUpgradeClick,
  selectedLanguage = 'en',
  placement = 'banner',
  style,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const [activeAdIndex, setActiveAdIndex] = useState(0);

  const config = getAdMobConfig();
  const langKey = (selectedLanguage as LanguageCode) || 'en';
  const handleUpgrade = onUpgradePress || onUpgradeClick;

  // Record impression on mount
  useEffect(() => {
    if (userTier !== 'pro' && config.enabled && !isDismissed) {
      recordAdImpression(placement);
    }
  }, [userTier, config.enabled, isDismissed, placement]);

  // If user is subscribed Pro or ads disabled, NEVER show ads!
  if (userTier === 'pro' || !config.enabled || isDismissed) {
    return null;
  }

  const sampleAds = [
    {
      sponsor: 'Zerodha & Groww Demat',
      headline: 'Zero-Brokerage Demat & SIP Investing',
      description: 'Invest in direct Mutual Funds with 0% commission & flat ₹20 F&O trades.',
      cta: 'Explore Demat',
      tag: 'AdMob Partner',
      rating: '4.8 ★★★★★',
      color: '#38BDF8',
      link: 'https://zerodha.com',
    },
    {
      sponsor: 'HDFC Tata Neu Infinity',
      headline: '5% Cashback on All UPI & Utility Payments',
      description: 'Lifetime free credit card with 8 complimentary domestic airport lounge visits.',
      cta: 'Check Card',
      tag: 'Verified Sponsor',
      rating: '4.9 ★★★★★',
      color: '#F43F5E',
      link: 'https://hdfcbank.com',
    },
    {
      sponsor: 'Vanguard Total Stock ETF',
      headline: 'Automate Global Passive Index Wealth',
      description: 'Ultra-low 0.03% expense ratio. Diversify across 3,700+ leading companies.',
      cta: 'Learn SIPs',
      tag: 'Sponsored',
      rating: '4.7 ★★★★★',
      color: '#10B981',
      link: 'https://vanguard.com',
    },
  ];

  const currentAd = sampleAds[activeAdIndex % sampleAds.length];

  const handleAdPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    recordAdClick('banner');
    try {
      Linking.openURL(currentAd.link);
    } catch {
      setActiveAdIndex((prev) => prev + 1);
    }
  };

  const removeAdsLabel =
    langKey === 'bn'
      ? '👑 প্রো-তে আপগ্রেড করে বিজ্ঞাপন সরান'
      : langKey === 'hi'
      ? '👑 प्रो में अपग्रेड करके विज्ञापन हटाएं'
      : langKey === 'es'
      ? '👑 Quitar anuncios con Pro'
      : '👑 Remove Ads with Pro VIP';

  return (
    <View style={[styles.container, style]}>
      {/* Top Banner Tag Header */}
      <View style={styles.topRow}>
        <View style={styles.tagGroup}>
          <View style={styles.admobBadge}>
            <Text style={styles.admobBadgeText}>AdMob</Text>
          </View>
          {config.testMode && (
            <View style={styles.testBadge}>
              <Text style={styles.testBadgeText}>TEST AD</Text>
            </View>
          )}
          <Text style={styles.sponsorTag}>{currentAd.tag}</Text>
        </View>

        {handleUpgrade && (
          <TouchableOpacity
            style={styles.proUpgradePill}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              handleUpgrade();
            }}
            activeOpacity={0.8}
          >
            <Crown size={11} color="#F59E0B" />
            <Text style={styles.proUpgradePillText}>Ad-Free</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Main Ad Content */}
      <TouchableOpacity
        style={styles.adCardBody}
        onPress={handleAdPress}
        activeOpacity={0.85}
      >
        <View style={styles.adInfo}>
          <Text style={styles.sponsorName}>{currentAd.sponsor} • {currentAd.rating}</Text>
          <Text style={styles.headline} numberOfLines={1}>
            {currentAd.headline}
          </Text>
          <Text style={styles.description} numberOfLines={1}>
            {currentAd.description}
          </Text>
        </View>

        <View style={styles.ctaButton}>
          <Text style={styles.ctaButtonText}>{currentAd.cta}</Text>
          <ExternalLink size={12} color="#020617" />
        </View>
      </TouchableOpacity>

      {/* Pro Removal Strip */}
      {handleUpgrade && (
        <TouchableOpacity
          style={styles.removeAdsStrip}
          onPress={handleUpgrade}
          activeOpacity={0.7}
        >
          <Text style={styles.removeAdsText}>{removeAdsLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tagGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  admobBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  admobBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#020617',
    letterSpacing: 0.5,
  },
  testBadge: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  testBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#F59E0B',
  },
  sponsorTag: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  proUpgradePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  proUpgradePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
  },
  adCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  adInfo: {
    flex: 1,
  },
  sponsorName: {
    fontSize: 10,
    color: '#38BDF8',
    fontWeight: '700',
    marginBottom: 2,
  },
  headline: {
    fontSize: 12,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  description: {
    fontSize: 10,
    color: '#94A3B8',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  ctaButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#020617',
  },
  removeAdsStrip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  removeAdsText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F59E0B',
  },
});
