import { router } from 'expo-router';

import { AppHeader, Card, Label, ListRow, Screen, ToggleRow } from '@/components/ui';
import { config } from '@/constants/config';
import { LANGUAGES, useT } from '@/i18n';
import { useAppStore } from '@/store/appStore';

export default function SettingsScreen() {
  const { t, lang } = useT();
  const prefs = useAppStore((s) => s.preferences);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const hideBalance = useAppStore((s) => s.hideBalance);
  const toggleHideBalance = useAppStore((s) => s.toggleHideBalance);

  return (
    <Screen header={<AppHeader title={t('settings')} />}>
      <Label>Notifications & alerts</Label>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ToggleRow icon="notifications-outline" title={t('pushNotifications')} subtitle="Transfer and wallet updates" value={prefs.pushNotifications} onValueChange={(v) => updatePreferences({ pushNotifications: v })} />
        <ToggleRow icon="trending-up-outline" title="Rate alerts" subtitle="Notify me when my target rate is reached" value={prefs.rateAlerts} onValueChange={(v) => updatePreferences({ rateAlerts: v })} />
        <ToggleRow icon="chatbox-outline" title="SMS receipts" subtitle="Text confirmation after each payout" value={prefs.smsReceipts} onValueChange={(v) => updatePreferences({ smsReceipts: v })} />
        <ToggleRow icon="megaphone-outline" title="Offers & news" subtitle="Occasional promotions (you can opt out any time)" value={prefs.marketing} onValueChange={(v) => updatePreferences({ marketing: v })} last />
      </Card>

      <Label>Security & privacy</Label>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ToggleRow icon="eye-off-outline" title="Hide balances" subtitle="Mask amounts on the home screen" value={hideBalance} onValueChange={toggleHideBalance} />
        <ListRow icon="lock-closed-outline" title="Security settings" subtitle="PIN, password, biometrics, 2FA, devices" onPress={() => router.push('/settings/security')} last />
      </Card>

      <Label>App</Label>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow icon="language-outline" title={t('language')} value={LANGUAGES.find((l) => l.id === lang)?.nativeName} onPress={() => router.push('/settings/language')} />
        <ListRow icon="notifications-circle-outline" title="Rate alerts" onPress={() => router.push('/rates/alerts')} last />
      </Card>

      <Label>Support & legal</Label>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <ListRow icon="help-buoy-outline" title={t('helpSupport')} subtitle="FAQs, live chat and tickets" onPress={() => router.push('/support')} />
        <ListRow icon="document-text-outline" title="Legal & policies" onPress={() => router.push('/settings/legal')} />
        <ListRow icon="trash-outline" title="Close account" danger onPress={() => router.push('/settings/close-account')} last />
      </Card>
      <ListRow title={`AfriSend v${config.version}`} subtitle={config.isDemo ? 'Demo build · data stays on this device' : undefined} last />
    </Screen>
  );
}
