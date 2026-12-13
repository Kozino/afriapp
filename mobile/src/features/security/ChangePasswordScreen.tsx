import { router } from 'expo-router';
import { useState } from 'react';

import { toast } from '@/components/feedback/dialogStore';
import { AppHeader, Button, Notice, Screen, TextField } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { validatePassword } from '@/utils/validation';

export default function ChangePasswordScreen() {
  const changePassword = useAppStore((s) => s.changePassword);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nextError = next ? validatePassword(next) ?? (next === current ? 'Choose a password you have not used before.' : null) : null;
  const repeatError = repeat && repeat !== next ? 'Passwords do not match.' : null;
  const valid = current && next && repeat && !nextError && !repeatError;

  const submit = async () => {
    setLoading(true);
    setError(null);
    const res = await changePassword(current, next);
    setLoading(false);
    if (!res.ok) return setError(res.error);
    toast('Password changed');
    router.back();
  };

  return (
    <Screen header={<AppHeader title="Change password" />} footer={<Button label="Update password" onPress={submit} disabled={!valid} loading={loading} />}>
      <TextField label="Current password" value={current} onChangeText={setCurrent} secureToggle autoComplete="current-password" icon="lock-closed-outline" />
      <TextField label="New password" value={next} onChangeText={setNext} secureToggle autoComplete="new-password" icon="key-outline" error={nextError} hint="At least 8 characters with letters and numbers." />
      <TextField label="Repeat new password" value={repeat} onChangeText={setRepeat} secureToggle icon="key-outline" error={repeatError} />
      {error ? <Notice tone="danger">{error}</Notice> : null}
    </Screen>
  );
}
