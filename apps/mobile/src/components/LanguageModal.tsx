import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Globe, X, CheckCircle2, Sparkles, Check } from 'lucide-react-native';
import {
  LanguageCode,
  SUPPORTED_LANGUAGES,
  formatCurrencyLocale,
  formatDateLocale,
  TRANSLATIONS,
} from '../i18n/translations';

interface LanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLanguage: string;
  currency?: string;
  onSelectLanguage: (lang: string) => void;
}

export const LanguageModal: React.FC<LanguageModalProps> = ({
  isOpen,
  onClose,
  selectedLanguage,
  currency = '৳',
  onSelectLanguage,
}) => {
  const [tempLang, setTempLang] = useState<LanguageCode>(
    (selectedLanguage as LanguageCode) || 'en'
  );

  // Sync tempLang when opened
  React.useEffect(() => {
    if (isOpen) {
      setTempLang((selectedLanguage as LanguageCode) || 'en');
    }
  }, [isOpen, selectedLanguage]);

  const activeLangInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === tempLang) || SUPPORTED_LANGUAGES[0];

  const handleApply = (langCode: LanguageCode) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSelectLanguage(langCode);
    onClose();
  };

  const sampleAmount = 125000;
  const sampleDate = new Date().toISOString().split('T')[0];

  const tPreview = (key: string) => {
    return TRANSLATIONS[tempLang]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <View style={styles.iconCircle}>
                <Globe size={22} color="#38BDF8" />
              </View>
              <View>
                <Text style={styles.headerTitle}>{tPreview('lang.modal_title')}</Text>
                <Text style={styles.headerSub}>{tPreview('lang.modal_subtitle')}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Real-time Locale Preview Strip */}
          <View style={styles.previewStrip}>
            <View style={styles.previewHeader}>
              <View style={styles.previewBadge}>
                <Sparkles size={12} color="#10B981" />
                <Text style={styles.previewBadgeText}>
                  {activeLangInfo.name} ({activeLangInfo.locale})
                </Text>
              </View>
              <Text style={styles.previewDirText}>
                {activeLangInfo.dir.toUpperCase()} • {activeLangInfo.nativeName}
              </Text>
            </View>
            <View style={styles.previewRow}>
              <View style={styles.previewMetric}>
                <Text style={styles.previewLabel}>{tPreview('overview.net_liquid')}</Text>
                <Text style={styles.previewVal}>
                  {formatCurrencyLocale(sampleAmount, currency, tempLang)}
                </Text>
              </View>
              <View style={styles.previewMetric}>
                <Text style={styles.previewLabel}>{tPreview('nav.overview')}</Text>
                <Text style={styles.previewVal}>{formatDateLocale(sampleDate, tempLang)}</Text>
              </View>
            </View>
          </View>

          {/* Language Selection List */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isSelected = tempLang === lang.code;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[styles.langRow, isSelected && styles.langRowActive]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setTempLang(lang.code);
                    handleApply(lang.code);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={styles.langLeft}>
                    <Text style={styles.flagText}>{lang.flag}</Text>
                    <View>
                      <View style={styles.langNameRow}>
                        <Text style={[styles.langName, isSelected && styles.langNameActive]}>
                          {lang.name}
                        </Text>
                        <View style={styles.localeTag}>
                          <Text style={styles.localeTagText}>{lang.locale}</Text>
                        </View>
                      </View>
                      <Text style={styles.langNative}>{lang.nativeName}</Text>
                    </View>
                  </View>
                  {isSelected ? (
                    <View style={styles.selectedBadge}>
                      <CheckCircle2 size={18} color="#10B981" />
                    </View>
                  ) : (
                    <View style={styles.unselectedCircle} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Quick Apply Button */}
          <TouchableOpacity
            style={styles.applyBtn}
            onPress={() => handleApply(tempLang)}
            activeOpacity={0.85}
          >
            <Check size={18} color="#020617" />
            <Text style={styles.applyBtnText}>
              Apply {activeLangInfo.name} ({activeLangInfo.nativeName})
            </Text>
          </TouchableOpacity>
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
    maxHeight: '88%',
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
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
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
  previewStrip: {
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 6,
    backgroundColor: '#020617',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  previewBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  previewDirText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 8,
  },
  previewMetric: {
    flex: 1,
  },
  previewLabel: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '500',
  },
  previewVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F8FAFC',
    marginTop: 2,
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0B132B',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  langRowActive: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  langLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },
  flagText: {
    fontSize: 26,
  },
  langNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  langNameActive: {
    color: '#10B981',
  },
  localeTag: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  localeTagText: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '600',
  },
  langNative: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  selectedBadge: {
    padding: 4,
  },
  unselectedCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#334155',
  },
  applyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    marginHorizontal: 20,
    marginTop: 6,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  applyBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#020617',
  },
});
