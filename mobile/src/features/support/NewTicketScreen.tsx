import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { transactionTitle } from '@/components/domain/TransactionRow';
import { AppHeader, Button, Card, Chip, KeyValue, Notice, Screen, TextField } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, spacing } from '@/theme';
import type { SupportTicket } from '@/types/models';
import { formatAmount } from '@/utils/format';

const CATEGORIES: { value: SupportTicket['category']; label: string }[] = [
  { value: 'general', label: 'Question' },
  { value: 'transfer_issue', label: 'Transfer problem' },
  { value: 'dispute', label: 'Dispute a transaction' },
  { value: 'account', label: 'Account & details' },
  { value: 'complaint', label: 'Complaint' },
];

/** Start a support conversation, report a transfer problem, or file a complaint. */
export default function NewTicketScreen() {
  const params = useLocalSearchParams<{ transactionId?: string; category?: SupportTicket['category']; subject?: string }>();
  const tx = useAppStore((s) => s.transactions.find((t) => t.id === params.transactionId));
  const createTicket = useAppStore((s) => s.createTicket);
  const [category, setCategory] = useState<SupportTicket['category']>(params.category ?? (tx ? 'transfer_issue' : 'general'));
  const [subject, setSubject] = useState(params.subject ?? (tx ? `Problem with ${tx.reference}` : ''));
  const [message, setMessage] = useState('');
  const valid = subject.trim().length >= 3 && message.trim().length >= 10;

  const submit = () => {
    const ticket = createTicket({ subject: subject.trim(), category, transactionId: tx?.id, message: message.trim() });
    router.replace({ pathname: '/support/chat/[id]', params: { id: ticket.id } });
  };

  return (
    <Screen header={<AppHeader title={category === 'complaint' ? 'Make a complaint' : 'Contact support'} />} footer={<Button label="Send" icon="send" onPress={submit} disabled={!valid} />}>
      <Text style={styles.label}>What is this about?</Text>
      <View style={styles.cats}>
        {CATEGORIES.map((c) => (
          <Chip key={c.value} label={c.label} active={category === c.value} onPress={() => setCategory(c.value)} />
        ))}
      </View>
      {tx ? (
        <Card style={{ marginBottom: spacing.lg }}>
          <KeyValue label="Transaction" value={transactionTitle(tx)} />
          <KeyValue label="Amount" value={`${formatAmount(tx.amount)} QAR`} />
          <KeyValue label="Reference" value={tx.reference} last />
        </Card>
      ) : null}
      <TextField label="Subject" value={subject} onChangeText={setSubject} placeholder="Short summary" />
      <TextField label="Message" value={message} onChangeText={setMessage} placeholder="Tell us what happened. Include dates and amounts if relevant." multiline numberOfLines={6} style={{ minHeight: 120, textAlignVertical: 'top' }} hint="Never share your password, PIN or one-time codes. AfriSend will never ask for them." />
      {category === 'complaint' || category === 'dispute' ? (
        <Notice tone="info">We acknowledge complaints within 1 business day and send a final response within 5 business days. If you are not satisfied, you can escalate to Qatar Central Bank’s consumer protection unit.</Notice>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: font.sm, fontWeight: '700', color: colors.textBody, marginBottom: spacing.sm },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xl },
});
