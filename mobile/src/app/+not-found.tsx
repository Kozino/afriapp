import { router } from 'expo-router';

import { Button, EmptyState, Screen } from '@/components/ui';

export default function NotFound() {
  return (
    <Screen scroll={false} contentStyle={{ justifyContent: 'center' }}>
      <EmptyState
        icon="compass-outline"
        title="Page not found"
        message="This page does not exist or has moved."
        action={<Button label="Go home" onPress={() => router.replace('/')} />}
      />
    </Screen>
  );
}
