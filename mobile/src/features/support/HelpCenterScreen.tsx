import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { dialog } from '@/components/feedback/dialogStore';
import { AppHeader, Badge, Button, Card, ListRow, SectionHeader, Screen } from '@/components/ui';
import { config } from '@/constants/config';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/format';
import { FAQ } from './faqData';
import { FaqList } from './FaqScreen';

const STATUS = { open: { label: 'Open', tone: 'warning' as const }, in_progress: { label: 'In progress', tone: 'info' as const }, resolved: { label: 'Resolved', tone: 'success' as const } };

export default function HelpCenterScreen() {
  const { t } = useT();
  const tickets = useAppStore((s) => s.tickets);

  const external = (kind: 'whatsapp' | 'call' | 'email') => {
    if (config.isDemo) {
      dialog({
        title: 'Available at launch',
        message: 'Phone, WhatsApp and email support open when AfriSend launches. In the demo, use in-app chat.',
        icon: 'info',
        actions: [
          { label: 'Close', style: 'cancel' },
          { label: 'Start chat', onPress: () => router.push('/support/new') },
        ],
      });
      return;
    }
    const url = kind === 'whatsapp' ? `https://wa.me/${config.support.whatsapp.replace(/\D/g, '')}` : kind === 'call' ? `tel:${config.support.phone}` : `mailto:${config.support.email}`;
    void Linking.openURL(url);
  };

  return (
    <Screen header={<AppHeader title={t('helpSupport')} />}>
      <Text style={styles.title}>{t('howCanWeHelp')}</Text>
      <Text style={styles.hours}>{config.support.hours}</Text>

      <Pressable style={styles.chat} onPress={() => router.push('/support/new')} accessibilityRole="button">
        <View style={styles.chatIcon}>
          <Ionicons name="chatbubbles" size={22} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.chatTitle}>Chat with us</Text>
          <Text style={styles.chatSub}>Typical reply in a few minutes</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.white} />
      </Pressable>

      <View style={styles.contacts}>
        <ContactCard icon="whatsapp" color="#25D366" label="WhatsApp" onPress={() => external('whatsapp')} />
        <ContactCard icon="phone-outline" color={colors.info} label="Call" onPress={() => external('call')} />
        <ContactCard icon="email-outline" color={colors.warning} label="Email" onPress={() => external('email')} />
      </View>

      {tickets.length ? (
        <>
          <SectionHeader title="My conversations" />
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {tickets.map((tk, i) => (
              <ListRow
                key={tk.id}
                icon="chatbox-ellipses-outline"
                title={tk.subject}
                subtitle={`${tk.reference} · ${timeAgo(tk.messages[tk.messages.length - 1]?.createdAt ?? tk.createdAt)}`}
                right={<Badge label={STATUS[tk.status].label} tone={STATUS[tk.status].tone} />}
                onPress={() => router.push({ pathname: '/support/chat/[id]', params: { id: tk.id } })}
                last={i === tickets.length - 1}
              />
            ))}
          </Card>
        </>
      ) : null}

      <SectionHeader title={t('faqTitle')} action="See all" onAction={() => router.push('/support/faq')} />
      <FaqList items={FAQ.slice(0, 4)} />

      <SectionHeader title="Not happy with our service?" />
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow icon="alert-circle-outline" title="Make a complaint" subtitle="We reply within 5 business days" onPress={() => router.push({ pathname: '/support/new', params: { category: 'complaint' } })} />
        <ListRow icon="document-text-outline" title="Complaints procedure" onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: 'complaints' } })} last />
      </Card>
      <Button label="Report fraud" variant="danger" icon="warning-outline" style={{ marginTop: spacing.lg }} onPress={() => router.push({ pathname: '/support/new', params: { category: 'complaint', subject: 'Suspected fraud' } })} />
    </Screen>
  );
}

function ContactCard({ icon, color, label, onPress }: { icon: keyof typeof MaterialCommunityIcons.glyphMap; color: string; label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.contact} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      <MaterialCommunityIcons name={icon} size={26} color={color} />
      <Text style={styles.contactLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: font.xl, fontWeight: '800', color: colors.textStrong },
  hours: { color: colors.textMuted, fontSize: font.sm, marginTop: 4, marginBottom: spacing.lg },
  chat: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.lg },
  chatIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primaryMid, alignItems: 'center', justifyContent: 'center' },
  chatTitle: { color: colors.white, fontWeight: '800', fontSize: font.base },
  chatSub: { color: colors.mint, fontSize: font.xs + 0.5 },
  contacts: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  contact: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: colors.surface, borderRadius: radius.lg, paddingVertical: spacing.lg, borderWidth: 1, borderColor: colors.borderSoft },
  contactLabel: { fontWeight: '700', color: colors.text, fontSize: font.sm },
});
