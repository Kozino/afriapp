import * as Clipboard from 'expo-clipboard';
import { Platform, Share } from 'react-native';

import { toast } from '@/components/feedback/dialogStore';

/** Copy text and confirm with a toast. */
export async function copyToClipboard(text: string, label = 'Copied') {
  try {
    await Clipboard.setStringAsync(text);
    toast(`${label} copied`);
  } catch {
    toast('Could not copy to clipboard', 'error');
  }
}

/** Share sheet on mobile; Web Share API or clipboard fallback on the web. */
export async function shareText(message: string, title?: string) {
  try {
    if (Platform.OS === 'web') {
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { share?: (d: ShareData) => Promise<void> }) : undefined;
      if (nav?.share) {
        await nav.share({ title, text: message });
        return;
      }
      await copyToClipboard(message, 'Details');
      return;
    }
    await Share.share({ message, title });
  } catch {
    // user dismissed the share sheet
  }
}
