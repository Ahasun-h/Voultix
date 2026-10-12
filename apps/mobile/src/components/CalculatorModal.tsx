import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { X, Delete, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

interface CalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: string;
}

export const CalculatorModal: React.FC<CalculatorModalProps> = ({
  isOpen,
  onClose,
  currency,
}) => {
  const [display, setDisplay] = useState<string>('0');
  const [equation, setEquation] = useState<string>('');

  const handlePress = (val: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (val === 'C') {
      setDisplay('0');
      setEquation('');
      return;
    }

    if (['+', '-', '*', '/'].includes(val)) {
      setEquation(`${display} ${val} `);
      setDisplay('0');
      return;
    }

    if (val === '=') {
      try {
        const fullExpr = `${equation}${display}`;
        // Safe evaluation of basic math
        const sanitized = fullExpr.replace(/[^0-9+\-*/.]/g, '');
        // eslint-disable-next-line no-eval
        const result = Function(`'use strict'; return (${sanitized})`)();
        setDisplay(String(result));
        setEquation('');
      } catch {
        setDisplay('Error');
      }
      return;
    }

    // 50/30/20 quick split
    if (val === '50/30/20') {
      const num = parseFloat(display);
      if (!isNaN(num) && num > 0) {
        const needs = Math.round(num * 0.5);
        const wants = Math.round(num * 0.3);
        const savings = Math.round(num * 0.2);
        setEquation(`50% Needs: ${currency}${needs} • 30% Wants: ${currency}${wants} • 20% Sav: ${currency}${savings}`);
      }
      return;
    }

    setDisplay((prev) => (prev === '0' ? val : prev + val));
  };

  const buttons = [
    ['C', '50/30/20', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '='],
  ];

  return (
    <Modal visible={isOpen} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.calcCard}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Voultix Financial Calculator</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* Display */}
          <View style={styles.displayContainer}>
            {equation ? <Text style={styles.equationText}>{equation}</Text> : null}
            <Text style={styles.displayText}>{display}</Text>
          </View>

          {/* Keypad */}
          <View style={styles.keypad}>
            {buttons.map((row, rIdx) => (
              <View key={rIdx} style={styles.row}>
                {row.map((btn) => (
                  <TouchableOpacity
                    key={btn}
                    style={[
                      styles.btn,
                      btn === '=' && styles.equalBtn,
                      ['+', '-', '*', '/'].includes(btn) && styles.opBtn,
                      btn === '50/30/20' && styles.splitBtn,
                    ]}
                    onPress={() => handlePress(btn)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.btnText,
                        btn === '=' && styles.equalBtnText,
                        btn === '50/30/20' && styles.splitBtnText,
                      ]}
                    >
                      {btn}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  calcCard: {
    width: '100%',
    backgroundColor: '#0F172A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  displayContainer: {
    backgroundColor: '#020617',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    padding: 16,
    alignItems: 'flex-end',
    marginBottom: 16,
    minHeight: 80,
    justifyContent: 'center',
  },
  equationText: {
    fontSize: 12,
    color: '#10B981',
    marginBottom: 4,
  },
  displayText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  keypad: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  btn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  opBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
  },
  equalBtn: {
    backgroundColor: '#10B981',
    flex: 2,
  },
  splitBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    flex: 2,
  },
  btnText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F8FAFC',
  },
  equalBtnText: {
    color: '#020617',
    fontWeight: '800',
  },
  splitBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#10B981',
  },
});
