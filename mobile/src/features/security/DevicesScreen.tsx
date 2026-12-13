import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { confirm, toast } from '@/components/feedback/dialogStore';
import { AppHeader, Badge, Button, Card, Notice, Screen } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/format';

export default function DevicesScreen() {
  const devices = useAppStore((s) => s.devices);
  const signOutDevice = useAppStore((s) => s.signOutDevice);
  const signOutOthers = useAppStore((s) => s.signOutOtherDevices);
  const others = devices.filter((d) => !d.current);

  return (
    <Screen header={<AppHeader title="Devices & sessions" />}>
      <Notice>If you see a device you do not recognise, sign it out and change your password.</Notice>
      {devices.map((d) => (
        <Card key={d.id} style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name={d.platform === 'Web' ? 'laptop-outline' : 'phone-portrait-outline'} size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.row}>
              <Text style={styles.name}>{d.name}</Text>
              {d.current ? <Badge label="This device" tone="success" /> : null}
            </View>
            <Text style={styles.sub}>
              {d.platform} · {d.location}
            </Text>
            <Text style={styles.sub}>{d.current ? 'Active now' : `Last active ${timeAgo(d.lastActive)}`}</Text>
          </View>
          {!d.current ? (
            <Button
              label="Sign out"
              size="sm"
              variant="danger"
              onPress={() =>
                confirm({ title: `Sign out ${d.name}?`, confirmLabel: 'Sign out', destructive: true, onConfirm: () => (signOutDevice(d.id), toast('Device signed out')) })
              }
            />
          ) : null}
        </Card>
      ))}
      {others.length ? (
        <Button
          label="Sign out all other devices"
          variant="outline"
          icon="log-out-outline"
          style={{ marginTop: spacing.lg }}
          onPress={() => confirm({ title: 'Sign out all other devices?', confirmLabel: 'Sign out all', destructive: true, onConfirm: () => (signOutOthers(), toast('Other devices signed out')) })}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  icon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  name: { fontWeight: '800', color: colors.text, fontSize: font.md },
  sub: { color: colors.textMuted, fontSize: font.xs + 0.5, marginTop: 2 },
});
