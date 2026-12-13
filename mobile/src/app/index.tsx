import { Redirect } from 'expo-router';

import { useAppStore } from '@/store/appStore';

/** Entry point: decides between onboarding, sign-in and the home tab. */
export default function Index() {
  const hasOnboarded = useAppStore((s) => s.hasOnboarded);
  const isSignedIn = useAppStore((s) => s.isSignedIn);
  if (isSignedIn) return <Redirect href="/home" />;
  if (!hasOnboarded) return <Redirect href="/onboarding" />;
  return <Redirect href="/welcome" />;
}
