import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, EmptyState, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

/** Conversation with support for one ticket. The mock agent replies automatically. */
export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ticket = useAppStore((s) => s.tickets.find((t) => t.id === id));
  const send = useAppStore((s) => s.sendTicketMessage);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef<FlatList>(null);
  const count = ticket?.messages.length ?? 0;

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }, [count]);

  if (!ticket) {
    return (
      <Screen header={<AppHeader title="Support" />}>
        <EmptyState icon="chatbubbles-outline" title="Conversation not found" />
      </Screen>
    );
  }

  const awaitingFirstReply = ticket.messages.every((m) => m.from === 'user');

  const submit = async () => {
    const body = text.trim();
    if (!body) return;
    setText('');
    setTyping(true);
    await send(ticket.id, body);
    setTyping(false);
  };

  return (
    <Screen scroll={false} padded={false} header={<AppHeader title={ticket.subject} subtitle={`${ticket.reference} · AfriSend Support`} />}>
      <FlatList
        ref={listRef}
        data={ticket.messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.from === 'user' ? styles.mine : styles.theirs]}>
            <Text style={[styles.text, item.from === 'user' && { color: colors.white }]}>{item.text}</Text>
            <Text style={[styles.time, item.from === 'user' && { color: colors.mint }]}>
              {new Date(item.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </Text>
          </View>
        )}
        ListFooterComponent={typing || awaitingFirstReply ? <Text style={styles.typing}>Support is typing…</Text> : undefined}
      />
      <View style={styles.composer}>
        <TextInput value={text} onChangeText={setText} placeholder="Write a message" placeholderTextColor={colors.textSubtle} style={styles.input} multiline accessibilityLabel="Message" />
        <Pressable onPress={submit} style={[styles.send, !text.trim() && { opacity: 0.4 }]} disabled={!text.trim()} accessibilityLabel="Send message">
          <Ionicons name="send" size={18} color={colors.white} />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.sm },
  bubble: { maxWidth: '82%', padding: spacing.md, borderRadius: radius.lg },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.borderSoft },
  text: { color: colors.text, fontSize: font.md, lineHeight: 20 },
  time: { color: colors.textSubtle, fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  typing: { color: colors.textMuted, fontSize: font.sm, fontStyle: 'italic', marginTop: spacing.sm },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.borderSoft, backgroundColor: colors.surface },
  input: { flex: 1, maxHeight: 120, backgroundColor: colors.background, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: font.md, color: colors.text, outlineStyle: 'none' } as never,
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
