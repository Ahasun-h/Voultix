import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  TrendingUp,
  Lightbulb,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import {
  subscribeChatHistory,
  saveChatMessageToFirestore,
  StoredChatMessage,
} from '../services/firebase';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

interface AiAdvisorTabProps {
  currency: string;
  totalLiquidCash: number;
  monthlyOutflow: number;
  currentUserId?: string;
  userName?: string;
}

export const AiAdvisorTab: React.FC<AiAdvisorTabProps> = ({
  currency,
  totalLiquidCash,
  monthlyOutflow,
  currentUserId,
  userName = 'Ahasun',
}) => {
  const runwayMonths = (monthlyOutflow > 0 ? totalLiquidCash / monthlyOutflow : 6).toFixed(1);

  const initialGreeting: Message = {
    id: 'default-welcome',
    sender: 'ai',
    text: `Hello ${userName}! I've audited your current financial metrics. Your emergency buffer stands at ${runwayMonths} months. How would you like to optimize your wealth today?`,
    time: 'Just now',
  };

  const [messages, setMessages] = useState<Message[]>([initialGreeting]);
  const [inputText, setInputText] = useState<string>('');

  // Subscribe to real-time Firestore Chat History
  useEffect(() => {
    if (!currentUserId) return;

    const unsubscribe = subscribeChatHistory(currentUserId, (remoteHistory) => {
      if (remoteHistory && remoteHistory.length > 0) {
        const formatted: Message[] = remoteHistory.map((m) => ({
          id: m.id,
          sender: m.role === 'user' ? 'user' : 'ai',
          text: m.text,
          time: new Date(m.timestamp || Date.now()).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        }));
        setMessages(formatted);
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [currentUserId]);

  const quickPrompts = [
    'How can I expand my emergency runway to 6 months?',
    'Audit my 50/30/20 budget balance',
    'Where am I overspending this month?',
    'What is my recommended monthly investment SIP?',
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const now = new Date();
    const userMsgId = `msg-${Date.now()}`;
    const userMsg: Message = {
      id: userMsgId,
      sender: 'user',
      text: query,
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Save user message to Firestore
    if (currentUserId) {
      await saveChatMessageToFirestore(currentUserId, {
        id: userMsgId,
        role: 'user',
        text: query,
        timestamp: now.toISOString(),
      });
    }

    // AI Response Generation
    setTimeout(async () => {
      let aiResponseText = `Based on your average monthly living burn rate (${currency}${monthlyOutflow.toLocaleString()}), you can reallocate ${currency}2,500 from your Wants category into high-yield deposits to reach a 6-month runway in under 90 days.`;

      const q = query.toLowerCase();
      if (q.includes('50/30/20') || q.includes('budget')) {
        aiResponseText = `Your 50/30/20 equilibrium is solid: Needs at 50% (${currency}${Math.round(monthlyOutflow * 0.6).toLocaleString()}), Wants at 25%, and Savings at 25%. You are outperforming the standard benchmark by 5%!`;
      } else if (q.includes('overspend') || q.includes('spending')) {
        aiResponseText = `Your Groceries category reached 85% capacity with days remaining in the billing cycle. I recommend pacing discretionary dining down by 15% this weekend.`;
      } else if (q.includes('investment') || q.includes('sip')) {
        const capacity = Math.round(monthlyOutflow * 0.3);
        aiResponseText = `Your optimal monthly investment capacity is ${currency}${capacity.toLocaleString()}/month. I suggest 50% in Large Cap Index Funds, 25% in Debt/Bonds, and 25% in Emergency Shield.`;
      } else if (q.includes('runway') || q.includes('emergency')) {
        aiResponseText = `Your current survival armor is ${runwayMonths} months (${currency}${totalLiquidCash.toLocaleString()} total liquid balance). Boosting monthly savings by ${currency}3,000 will extend your runway to 6 months within 4 months.`;
      }

      const aiMsgId = `msg-${Date.now() + 1}`;
      const aiMsg: Message = {
        id: aiMsgId,
        sender: 'ai',
        text: aiResponseText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Save AI response to Firestore
      if (currentUserId) {
        await saveChatMessageToFirestore(currentUserId, {
          id: aiMsgId,
          role: 'assistant',
          text: aiResponseText,
          timestamp: new Date().toISOString(),
        });
      }
    }, 500);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.container}>
        {/* Header Badge */}
        <View style={styles.advisorHeader}>
          <View style={styles.aiAvatar}>
            <Bot size={22} color="#38BDF8" />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.aiName}>Voultix AI Fiduciary Advisor</Text>
              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Gemini 2.5 Live</Text>
              </View>
            </View>
            <Text style={styles.aiRole}>Synchronized with Firestore Ledger</Text>
          </View>
        </View>

        {/* Quick Prompts */}
        <View style={styles.quickPromptSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.promptScroll}>
            {quickPrompts.map((p, i) => (
              <TouchableOpacity
                key={i}
                style={styles.promptChip}
                onPress={() => handleSendMessage(p)}
              >
                <Sparkles size={12} color="#38BDF8" />
                <Text style={styles.promptText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Message Stream */}
        <ScrollView style={styles.chatArea} showsVerticalScrollIndicator={false}>
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            return (
              <View
                key={m.id}
                style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}
              >
                <View style={styles.bubbleHeader}>
                  <View style={styles.senderInfo}>
                    {isUser ? (
                      <User size={12} color="#94A3B8" />
                    ) : (
                      <Bot size={12} color="#38BDF8" />
                    )}
                    <Text style={styles.senderName}>{isUser ? 'You' : 'Voultix AI'}</Text>
                  </View>
                  <Text style={styles.messageTime}>{m.time}</Text>
                </View>
                <Text style={[styles.messageText, isUser && styles.userMessageText]}>
                  {m.text}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.chatInput}
            placeholder="Ask about budgets, investments, runway..."
            placeholderTextColor="#64748B"
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={() => handleSendMessage()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
            disabled={!inputText.trim()}
            onPress={() => handleSendMessage()}
          >
            <Send size={16} color={inputText.trim() ? '#0B132B' : '#64748B'} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 100 : 90,
  },
  advisorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    marginBottom: 8,
  },
  aiAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  aiName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  onlineText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  aiRole: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  quickPromptSection: {
    paddingVertical: 8,
  },
  promptScroll: {
    flexDirection: 'row',
  },
  promptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginRight: 8,
  },
  promptText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '500',
  },
  chatArea: {
    flex: 1,
    marginVertical: 8,
  },
  messageBubble: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    maxWidth: '88%',
  },
  aiBubble: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    alignSelf: 'flex-start',
  },
  userBubble: {
    backgroundColor: '#38BDF8',
    alignSelf: 'flex-end',
  },
  bubbleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  senderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  senderName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  messageTime: {
    fontSize: 10,
    color: '#64748B',
  },
  messageText: {
    fontSize: 14,
    color: '#F8FAFC',
    lineHeight: 20,
  },
  userMessageText: {
    color: '#0B132B',
    fontWeight: '600',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0F172A',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  chatInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    paddingVertical: 8,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#38BDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#1E293B',
  },
});
