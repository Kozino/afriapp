import { router } from 'expo-router';

import { AppHeader, Card, ListRow, Screen } from '@/components/ui';
import { LEGAL_DOCS, type LegalDocId } from './documents';

const ICONS: Record<LegalDocId, Parameters<typeof ListRow>[0]['icon']> = {
  terms: 'document-text-outline',
  privacy: 'lock-closed-outline',
  aml: 'shield-checkmark-outline',
  fees: 'pricetag-outline',
  refunds: 'return-down-back-outline',
  complaints: 'chatbox-ellipses-outline',
};

export default function LegalIndexScreen() {
  const ids = Object.keys(LEGAL_DOCS) as LegalDocId[];
  return (
    <Screen header={<AppHeader title="Legal & policies" />}>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {ids.map((id, i) => (
          <ListRow key={id} icon={ICONS[id]} title={LEGAL_DOCS[id].title} subtitle={`Updated ${LEGAL_DOCS[id].updated}`} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: id } })} last={i === ids.length - 1} />
        ))}
      </Card>
    </Screen>
  );
}
