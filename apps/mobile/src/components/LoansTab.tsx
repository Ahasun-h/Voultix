import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  HandCoins,
  Landmark,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Send,
  ArrowRight,
  TrendingDown,
  Building,
  User,
  Phone,
  X,
  CreditCard,
  Clock,
} from 'lucide-react-native';
import { BankLoan, MoneyLentRecord, LoanType, BorrowerRelationship } from '@workspace/shared';

interface LoansTabProps {
  currency: string;
  bankLoans: BankLoan[];
  moneyLent: MoneyLentRecord[];
  onAddLoan: (loan: Omit<BankLoan, 'id'>) => void;
  onDeleteLoan: (loanId: string) => void;
  onPayLoanEmi?: (loanId: string, amount: number) => void;
  onAddMoneyLent: (record: Omit<MoneyLentRecord, 'id'>) => void;
  onDeleteMoneyLent: (recordId: string) => void;
  onRecordRepayment?: (recordId: string, amount: number) => void;
}

export const LoansTab: React.FC<LoansTabProps> = ({
  currency,
  bankLoans,
  moneyLent,
  onAddLoan,
  onDeleteLoan,
  onPayLoanEmi,
  onAddMoneyLent,
  onDeleteMoneyLent,
  onRecordRepayment,
}) => {
  const [subTab, setSubTab] = useState<'liabilities' | 'receivables'>('liabilities');

  // Add Loan Modal state
  const [showAddLoanModal, setShowAddLoanModal] = useState<boolean>(false);
  const [loanName, setLoanName] = useState<string>('');
  const [lender, setLender] = useState<string>('');
  const [loanType, setLoanType] = useState<LoanType>('Personal Loan');
  const [principal, setPrincipal] = useState<string>('');
  const [outstanding, setOutstanding] = useState<string>('');
  const [interestRate, setInterestRate] = useState<string>('9.5');
  const [monthlyEmi, setMonthlyEmi] = useState<string>('');
  const [tenureRemaining, setTenureRemaining] = useState<string>('24');
  const [nextDueDate, setNextDueDate] = useState<string>('');

  // Add Money Lent Modal state
  const [showAddLentModal, setShowAddLentModal] = useState<boolean>(false);
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [relationship, setRelationship] = useState<BorrowerRelationship>('Friend');
  const [contactInfo, setContactInfo] = useState<string>('');
  const [amountLent, setAmountLent] = useState<string>('');
  const [expectedReturnDate, setExpectedReturnDate] = useState<string>('');
  const [lentNotes, setLentNotes] = useState<string>('');

  // Pay EMI Modal
  const [payingLoan, setPayingLoan] = useState<BankLoan | null>(null);
  const [emiAmountInput, setEmiAmountInput] = useState<string>('');

  // Repayment Modal
  const [repayingRecord, setRepayingRecord] = useState<MoneyLentRecord | null>(null);
  const [repayAmountInput, setRepayAmountInput] = useState<string>('');

  // Calculations
  const activeLoans = bankLoans.filter((l) => l.status === 'Active');
  const totalLoanDebt = activeLoans.reduce((sum, l) => sum + (l.outstandingBalance || 0), 0);
  const totalMonthlyEmi = activeLoans.reduce((sum, l) => sum + (l.monthlyEmi || 0), 0);

  const activeMoneyLent = moneyLent.filter((m) => m.status !== 'Settled');
  const totalLentReceivables = activeMoneyLent.reduce((sum, m) => sum + (m.remainingBalance || 0), 0);

  const handleCreateLoan = () => {
    if (!loanName.trim() || !principal || !outstanding) {
      Alert.alert('Required Fields', 'Please enter loan title, principal amount, and current balance.');
      return;
    }
    const pVal = parseFloat(principal) || 0;
    const oVal = parseFloat(outstanding) || 0;
    const emiVal = parseFloat(monthlyEmi) || 0;
    const rateVal = parseFloat(interestRate) || 0;
    const tenureVal = parseInt(tenureRemaining) || 12;

    onAddLoan({
      loanName: loanName.trim(),
      lender: lender.trim() || 'Bank',
      loanType,
      principalAmount: pVal,
      outstandingBalance: oVal,
      interestRate: rateVal,
      monthlyEmi: emiVal,
      tenureMonthsRemaining: tenureVal,
      startDate: new Date().toISOString().split('T')[0],
      nextDueDate: nextDueDate.trim() || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      color: '#6366F1',
      status: 'Active',
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAddLoanModal(false);
    setLoanName('');
    setLender('');
    setPrincipal('');
    setOutstanding('');
    setMonthlyEmi('');
  };

  const handleCreateMoneyLent = () => {
    if (!borrowerName.trim() || !amountLent) {
      Alert.alert('Required Fields', 'Please enter borrower name and amount lent.');
      return;
    }
    const aVal = parseFloat(amountLent) || 0;

    onAddMoneyLent({
      borrowerName: borrowerName.trim(),
      relationship,
      contactInfo: contactInfo.trim() || undefined,
      amountLent: aVal,
      amountRepaid: 0,
      remainingBalance: aVal,
      dateLent: new Date().toISOString().split('T')[0],
      expectedReturnDate: expectedReturnDate.trim() || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      status: 'Active',
      notes: lentNotes.trim() || undefined,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowAddLentModal(false);
    setBorrowerName('');
    setAmountLent('');
    setContactInfo('');
    setLentNotes('');
  };

  const handleConfirmPayEmi = () => {
    if (!payingLoan) return;
    const amt = parseFloat(emiAmountInput) || payingLoan.monthlyEmi;
    if (onPayLoanEmi) {
      onPayLoanEmi(payingLoan.id, amt);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('EMI Recorded', `Payment of ${currency}${amt.toLocaleString()} recorded for ${payingLoan.loanName}.`);
    setPayingLoan(null);
    setEmiAmountInput('');
  };

  const handleConfirmRepayment = () => {
    if (!repayingRecord) return;
    const amt = parseFloat(repayAmountInput) || repayingRecord.remainingBalance;
    if (onRecordRepayment) {
      onRecordRepayment(repayingRecord.id, amt);
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Repayment Recorded', `Received ${currency}${amt.toLocaleString()} from ${repayingRecord.borrowerName}.`);
    setRepayingRecord(null);
    setRepayAmountInput('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* Header Banner */}
      <View style={styles.headerCard}>
        <View style={styles.headerBadge}>
          <HandCoins size={14} color="#6366F1" />
          <Text style={styles.headerBadgeText}>DEBT & RECEIVABLES HUB</Text>
        </View>
        <Text style={styles.headerTitle}>Loans & Money Lent</Text>
        <Text style={styles.headerSubtitle}>
          Track bank liabilities, EMIs, and personal loans lent to friends & family.
        </Text>

        {/* Sub-tab Switcher */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, subTab === 'liabilities' && styles.toggleBtnActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSubTab('liabilities');
            }}
          >
            <Landmark size={14} color={subTab === 'liabilities' ? '#FFFFFF' : '#64748B'} />
            <Text style={[styles.toggleBtnText, subTab === 'liabilities' && styles.toggleBtnTextActive]}>
              Bank Loans ({bankLoans.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.toggleBtn, subTab === 'receivables' && styles.toggleBtnActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSubTab('receivables');
            }}
          >
            <HandCoins size={14} color={subTab === 'receivables' ? '#FFFFFF' : '#64748B'} />
            <Text style={[styles.toggleBtnText, subTab === 'receivables' && styles.toggleBtnTextActive]}>
              Money Lent ({moneyLent.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* KPI Stats Row */}
      {subTab === 'liabilities' ? (
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Loan Debt</Text>
            <Text style={[styles.kpiValue, { color: '#F43F5E' }]}>
              {currency}{totalLoanDebt.toLocaleString()}
            </Text>
            <Text style={styles.kpiSub}>{activeLoans.length} active facilities</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Monthly EMI Outflow</Text>
            <Text style={[styles.kpiValue, { color: '#F8FAFC' }]}>
              {currency}{totalMonthlyEmi.toLocaleString()}
            </Text>
            <Text style={styles.kpiSub}>Due each month</Text>
          </View>
        </View>
      ) : (
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Lent Receivables</Text>
            <Text style={[styles.kpiValue, { color: '#10B981' }]}>
              {currency}{totalLentReceivables.toLocaleString()}
            </Text>
            <Text style={styles.kpiSub}>{activeMoneyLent.length} pending returns</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Settled Debts</Text>
            <Text style={[styles.kpiValue, { color: '#F8FAFC' }]}>
              {moneyLent.filter((m) => m.status === 'Settled').length}
            </Text>
            <Text style={styles.kpiSub}>Fully repaid</Text>
          </View>
        </View>
      )}

      {/* Action Button */}
      {subTab === 'liabilities' ? (
        <TouchableOpacity
          style={[styles.primaryActionBtn, { backgroundColor: '#4F46E5' }]}
          onPress={() => setShowAddLoanModal(true)}
          activeOpacity={0.8}
        >
          <Plus size={18} color="#FFFFFF" />
          <Text style={styles.primaryActionText}>Add Bank Loan / EMI</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.primaryActionBtn, { backgroundColor: '#059669' }]}
          onPress={() => setShowAddLentModal(true)}
          activeOpacity={0.8}
        >
          <Plus size={18} color="#FFFFFF" />
          <Text style={styles.primaryActionText}>Record Money Lent</Text>
        </TouchableOpacity>
      )}

      {/* List Section */}
      {subTab === 'liabilities' ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Borrowings & Facilities</Text>
          {bankLoans.length === 0 ? (
            <View style={styles.emptyCard}>
              <Landmark size={36} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Bank Loans</Text>
              <Text style={styles.emptyDesc}>You have no recorded loans or monthly EMIs.</Text>
            </View>
          ) : (
            bankLoans.map((loan) => (
              <View key={loan.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemLeft}>
                    <View style={[styles.itemIcon, { backgroundColor: 'rgba(99, 102, 241, 0.1)' }]}>
                      <Landmark size={18} color="#6366F1" />
                    </View>
                    <View>
                      <Text style={styles.itemTitle}>{loan.loanName}</Text>
                      <Text style={styles.itemSub}>{loan.lender} • {loan.loanType}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      Alert.alert('Delete Loan', `Remove ${loan.loanName}?`, [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => onDeleteLoan(loan.id) },
                      ]);
                    }}
                  >
                    <Trash2 size={16} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                {/* Balance Progress */}
                <View style={styles.loanDetailRow}>
                  <View>
                    <Text style={styles.detailLabel}>Outstanding Balance</Text>
                    <Text style={styles.detailValueBold}>
                      {currency}{(loan.outstandingBalance || 0).toLocaleString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.detailLabel}>Monthly EMI</Text>
                    <Text style={[styles.detailValueBold, { color: '#6366F1' }]}>
                      {currency}{(loan.monthlyEmi || 0).toLocaleString()}/mo
                    </Text>
                  </View>
                </View>

                {/* Metadata & Actions */}
                <View style={styles.itemFooter}>
                  <View style={styles.footerInfo}>
                    <Clock size={12} color="#64748B" />
                    <Text style={styles.footerInfoText}>
                      Next due: {loan.nextDueDate || 'End of month'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.payEmiBtn}
                    onPress={() => {
                      setPayingLoan(loan);
                      setEmiAmountInput(String(loan.monthlyEmi || ''));
                    }}
                  >
                    <Text style={styles.payEmiBtnText}>Pay EMI</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      ) : (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Money Lent to Others</Text>
          {moneyLent.length === 0 ? (
            <View style={styles.emptyCard}>
              <HandCoins size={36} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Money Lent</Text>
              <Text style={styles.emptyDesc}>Track cash or loans lent to friends, relatives, or coworkers.</Text>
            </View>
          ) : (
            moneyLent.map((record) => (
              <View key={record.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemLeft}>
                    <View style={[styles.itemIcon, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                      <User size={18} color="#10B981" />
                    </View>
                    <View>
                      <Text style={styles.itemTitle}>{record.borrowerName}</Text>
                      <Text style={styles.itemSub}>{record.relationship} {record.contactInfo ? `• ${record.contactInfo}` : ''}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      Alert.alert('Delete Record', `Remove ${record.borrowerName}'s lent record?`, [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => onDeleteMoneyLent(record.id) },
                      ]);
                    }}
                  >
                    <Trash2 size={16} color="#94A3B8" />
                  </TouchableOpacity>
                </View>

                {/* Amount details */}
                <View style={styles.loanDetailRow}>
                  <View>
                    <Text style={styles.detailLabel}>Remaining Receivable</Text>
                    <Text style={[styles.detailValueBold, { color: '#10B981' }]}>
                      {currency}{(record.remainingBalance || 0).toLocaleString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.detailLabel}>Initial Amount</Text>
                    <Text style={styles.detailValue}>
                      {currency}{(record.amountLent || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>

                {/* Footer & Repayment */}
                <View style={styles.itemFooter}>
                  <View style={styles.footerInfo}>
                    <Calendar size={12} color="#64748B" />
                    <Text style={styles.footerInfoText}>
                      Return: {record.expectedReturnDate || 'Flexible'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.repayBtn}
                    onPress={() => {
                      setRepayingRecord(record);
                      setRepayAmountInput(String(record.remainingBalance || ''));
                    }}
                  >
                    <Text style={styles.repayBtnText}>Record Repayment</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      {/* Modal: Add Bank Loan */}
      <Modal visible={showAddLoanModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Bank Loan / Facility</Text>
              <TouchableOpacity onPress={() => setShowAddLoanModal(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Loan Title</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Home Loan, Car Loan"
                placeholderTextColor="#94A3B8"
                value={loanName}
                onChangeText={setLoanName}
              />

              <Text style={styles.inputLabel}>Lender / Financial Institution</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. City Bank, HSBC"
                placeholderTextColor="#94A3B8"
                value={lender}
                onChangeText={setLender}
              />

              <View style={styles.inputRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>Principal ({currency})</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="500000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={principal}
                    onChangeText={setPrincipal}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.inputLabel}>Outstanding ({currency})</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="420000"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={outstanding}
                    onChangeText={setOutstanding}
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.inputLabel}>Monthly EMI ({currency})</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="12500"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={monthlyEmi}
                    onChangeText={setMonthlyEmi}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.inputLabel}>Interest Rate (%)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="9.5"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={interestRate}
                    onChangeText={setInterestRate}
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleCreateLoan}>
                <Text style={styles.submitBtnText}>Save Bank Loan</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Add Money Lent */}
      <Modal visible={showAddLentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record Money Lent</Text>
              <TouchableOpacity onPress={() => setShowAddLentModal(false)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Borrower Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Rahat Karim"
                placeholderTextColor="#94A3B8"
                value={borrowerName}
                onChangeText={setBorrowerName}
              />

              <Text style={styles.inputLabel}>Amount Lent ({currency})</Text>
              <TextInput
                style={styles.textInput}
                placeholder="15000"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={amountLent}
                onChangeText={setAmountLent}
              />

              <Text style={styles.inputLabel}>Phone / Contact</Text>
              <TextInput
                style={styles.textInput}
                placeholder="+880 1711..."
                placeholderTextColor="#94A3B8"
                value={contactInfo}
                onChangeText={setContactInfo}
              />

              <Text style={styles.inputLabel}>Expected Return Date</Text>
              <TextInput
                style={styles.textInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
                value={expectedReturnDate}
                onChangeText={setExpectedReturnDate}
              />

              <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#059669' }]} onPress={handleCreateMoneyLent}>
                <Text style={styles.submitBtnText}>Save Lent Record</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal: Pay EMI */}
      <Modal visible={payingLoan !== null} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pay EMI for {payingLoan?.loanName}</Text>
              <TouchableOpacity onPress={() => setPayingLoan(null)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Payment Amount ({currency})</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="numeric"
              value={emiAmountInput}
              onChangeText={setEmiAmountInput}
            />
            <TouchableOpacity style={styles.submitBtn} onPress={handleConfirmPayEmi}>
              <Text style={styles.submitBtnText}>Confirm EMI Payment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal: Record Repayment */}
      <Modal visible={repayingRecord !== null} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Repayment from {repayingRecord?.borrowerName}</Text>
              <TouchableOpacity onPress={() => setRepayingRecord(null)}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Repayment Received ({currency})</Text>
            <TextInput
              style={styles.textInput}
              keyboardType="numeric"
              value={repayAmountInput}
              onChangeText={setRepayAmountInput}
            />
            <TouchableOpacity style={[styles.submitBtn, { backgroundColor: '#059669' }]} onPress={handleConfirmRepayment}>
              <Text style={styles.submitBtnText}>Confirm Repayment</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 110,
  },
  headerCard: {
    backgroundColor: '#0F172A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginBottom: 6,
  },
  headerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#818CF8',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 18,
    marginBottom: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 12,
    padding: 3,
    gap: 4,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#1E293B',
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  toggleBtnTextActive: {
    color: '#F8FAFC',
    fontWeight: '700',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  kpiSub: {
    fontSize: 10,
    color: '#64748B',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
    marginBottom: 20,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#F8FAFC',
    marginTop: 10,
    marginBottom: 4,
  },
  emptyDesc: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  itemCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  itemSub: {
    fontSize: 11,
    color: '#94A3B8',
  },
  loanDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#020617',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  detailLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginBottom: 2,
  },
  detailValueBold: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerInfoText: {
    fontSize: 11,
    color: '#94A3B8',
  },
  payEmiBtn: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(99, 102, 241, 0.3)',
  },
  payEmiBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#818CF8',
  },
  repayBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  repayBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#34D399',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0F172A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#F8FAFC',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 4,
    marginTop: 8,
  },
  textInput: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#F8FAFC',
  },
  inputRow: {
    flexDirection: 'row',
  },
  submitBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
