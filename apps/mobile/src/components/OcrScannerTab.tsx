import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import {
  Camera,
  Image as ImageIcon,
  Sparkles,
  CheckCircle,
  ShoppingBag,
  Calendar,
  CreditCard,
  DollarSign,
  FileText,
} from 'lucide-react-native';

interface OcrScannerTabProps {
  currency: string;
  onSaveToLedger: (item: {
    merchant: string;
    amount: number;
    category: string;
    date: string;
    paymentMethod: string;
  }) => void;
}

export const OcrScannerTab: React.FC<OcrScannerTabProps> = ({
  currency,
  onSaveToLedger,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [parsedData, setParsedData] = useState<{
    merchant: string;
    date: string;
    amount: number;
    tax: number;
    category: string;
    paymentMethod: string;
    items: { name: string; qty: number; price: number }[];
  } | null>(null);

  const handleCaptureCamera = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera Permission Required', 'Please enable camera access in settings.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      processReceipt(result.assets[0].uri);
    }
  };

  const handlePickGallery = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      processReceipt(result.assets[0].uri);
    }
  };

  const processReceipt = (imageUri: string) => {
    setSelectedImage(imageUri);
    setIsAnalyzing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Simulate Gemini 2.5 Flash Vision Multimodal Extraction
    setTimeout(() => {
      setIsAnalyzing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setParsedData({
        merchant: 'Agora Superstore Gulshan',
        date: new Date().toISOString().split('T')[0],
        amount: 2450,
        tax: 120,
        category: 'Groceries',
        paymentMethod: 'Credit Card',
        items: [
          { name: 'Organic Almond Milk 1L', qty: 2, price: 650 },
          { name: 'Whole Wheat Bread Loaf', qty: 1, price: 180 },
          { name: 'Fresh Imported Apples (1kg)', qty: 1, price: 420 },
          { name: 'Olive Oil Extra Virgin 500ml', qty: 1, price: 1200 },
        ],
      });
    }, 1200);
  };

  const sampleReceipts = [
    {
      label: '🛒 Superstore Grocery',
      merchant: 'Agora Superstore Gulshan',
      amount: 2450,
      tax: 120,
      category: 'Groceries',
      paymentMethod: 'Credit Card',
      items: [
        { name: 'Organic Almond Milk 1L', qty: 2, price: 650 },
        { name: 'Whole Wheat Bread Loaf', qty: 1, price: 180 },
        { name: 'Imported Apples (1kg)', qty: 1, price: 420 },
        { name: 'Extra Virgin Olive Oil', qty: 1, price: 1200 },
      ],
    },
    {
      label: '☕ Dining & Coffee',
      merchant: 'North End Coffee Roasters',
      amount: 780,
      tax: 60,
      category: 'Food & Dining',
      paymentMethod: 'bKash / Wallet',
      items: [
        { name: 'Spanish Latte Double', qty: 1, price: 380 },
        { name: 'Smoked Chicken Croissant', qty: 1, price: 400 },
      ],
    },
    {
      label: '⛽ Shell Petrol Refuel',
      merchant: 'Padma Oil Fuel Station',
      amount: 3200,
      tax: 150,
      category: 'Travel',
      paymentMethod: 'Debit Card',
      items: [
        { name: 'Octane High Grade (25L)', qty: 25, price: 3200 },
      ],
    },
    {
      label: '💊 Pharmacy Healthcare',
      merchant: 'Lazz Pharma Dhanmondi',
      amount: 1450,
      tax: 50,
      category: 'Healthcare',
      paymentMethod: 'Cash',
      items: [
        { name: 'Multivitamin Complex 60s', qty: 1, price: 950 },
        { name: 'First Aid Antiseptic Pack', qty: 1, price: 500 },
      ],
    },
  ];

  const handlePickSample = (sample: typeof sampleReceipts[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsAnalyzing(true);
    setSelectedImage('https://images.unsplash.com/photo-1554415707-9e420193af42?auto=format&fit=crop&w=400&q=80');

    setTimeout(() => {
      setIsAnalyzing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setParsedData({
        merchant: sample.merchant,
        date: new Date().toISOString().split('T')[0],
        amount: sample.amount,
        tax: sample.tax,
        category: sample.category,
        paymentMethod: sample.paymentMethod,
        items: sample.items,
      });
    }, 600);
  };

  const handleIngest = () => {
    if (!parsedData) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSaveToLedger({
      merchant: parsedData.merchant,
      amount: parsedData.amount,
      category: parsedData.category,
      date: parsedData.date,
      paymentMethod: parsedData.paymentMethod,
    });
    Alert.alert('Ledger Ingestion Complete', `${parsedData.merchant} (${currency}${parsedData.amount}) added to expenses.`);
    setParsedData(null);
    setSelectedImage(null);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#020617' }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Info */}
      <View style={styles.headerBadge}>
        <Sparkles size={16} color="#10B981" />
        <Text style={styles.headerBadgeText}>Gemini 2.5 Flash Multimodal OCR</Text>
      </View>
      <Text style={styles.title}>Autonomous Receipt Scanner</Text>
      <Text style={styles.subtitle}>
        Snap photos of paper receipts or choose sample digital bills to autonomously extract line items and log expenses.
      </Text>

      {/* Quick Sample Receipts Bar */}
      <Text style={styles.samplesLabel}>Tap Sample Document to Test OCR:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sampleScroll}>
        {sampleReceipts.map((s, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.sampleCard}
            onPress={() => handlePickSample(s)}
            activeOpacity={0.75}
          >
            <Text style={styles.sampleCardTitle}>{s.label}</Text>
            <Text style={styles.sampleCardAmt}>{currency}{s.amount.toLocaleString()}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Capture Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.captureBtn} onPress={handleCaptureCamera} activeOpacity={0.85}>
          <Camera size={22} color="#020617" />
          <Text style={styles.captureBtnText}>Take Receipt Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.galleryBtn} onPress={handlePickGallery} activeOpacity={0.85}>
          <ImageIcon size={20} color="#10B981" />
          <Text style={styles.galleryBtnText}>Choose from Gallery</Text>
        </TouchableOpacity>
      </View>

      {/* Image Preview / Scanning State */}
      {selectedImage && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: selectedImage }} style={styles.receiptPreviewImage} resizeMode="cover" />
          {isAnalyzing && (
            <View style={styles.analyzingOverlay}>
              <ActivityIndicator size="large" color="#10B981" />
              <Text style={styles.analyzingText}>Gemini Flash Vision Analyzing Document...</Text>
            </View>
          )}
        </View>
      )}

      {/* Parsed Results Card */}
      {parsedData && (
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <View>
              <Text style={styles.merchantTitle}>{parsedData.merchant}</Text>
              <Text style={styles.dateSubtitle}>{parsedData.date} • {parsedData.category}</Text>
            </View>
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>
                {currency}{parsedData.amount.toLocaleString()}
              </Text>
            </View>
          </View>

          {/* Items breakdown */}
          <Text style={styles.itemsHeader}>Extracted Line Items</Text>
          {parsedData.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.qty}x {item.name}</Text>
              <Text style={styles.itemPrice}>{currency}{item.price}</Text>
            </View>
          ))}

          <View style={styles.taxRow}>
            <Text style={styles.taxLabel}>VAT / Sales Tax included</Text>
            <Text style={styles.taxValue}>{currency}{parsedData.tax}</Text>
          </View>

          {/* One-Click Ingestion */}
          <TouchableOpacity style={styles.ingestBtn} onPress={handleIngest} activeOpacity={0.85}>
            <CheckCircle size={18} color="#020617" />
            <Text style={styles.ingestBtnText}>Ingest to Financial Ledger</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    alignSelf: 'flex-start',
    marginTop: 8,
    marginBottom: 8,
    gap: 6,
  },
  headerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#10B981',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 20,
  },
  actionRow: {
    gap: 12,
    marginBottom: 20,
  },
  captureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  captureBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#020617',
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#334155',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  galleryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  previewContainer: {
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  receiptPreviewImage: {
    width: '100%',
    height: '100%',
  },
  analyzingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 6, 23, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  analyzingText: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
  },
  resultCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    paddingBottom: 14,
    marginBottom: 14,
  },
  merchantTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  dateSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  totalBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  totalBadgeText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#10B981',
  },
  itemsHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  itemName: {
    fontSize: 13,
    color: '#E2E8F0',
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
  taxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    marginTop: 10,
    paddingTop: 10,
    marginBottom: 16,
  },
  taxLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  taxValue: {
    fontSize: 12,
    color: '#94A3B8',
  },
  ingestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  ingestBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#020617',
  },
  samplesLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  sampleScroll: {
    marginBottom: 16,
  },
  sampleCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 10,
    alignItems: 'center',
  },
  sampleCardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  sampleCardAmt: {
    fontSize: 12,
    fontWeight: '800',
    color: '#10B981',
    marginTop: 3,
  },
});
