import { useEffect } from 'react';

import { getCorridor } from '@/constants/corridors';
import { customerRate } from '@/constants/pricing';
import { useAppStore } from '@/store/appStore';
import { formatRate } from '@/utils/format';
import { simulatedRate } from '@/utils/rates';

/**
 * Checks active rate alerts every minute while the app is open and posts a
 * notification when the target is reached (then switches that alert off).
 * In production this runs on the server and arrives as a push notification.
 */
export function useRateAlertWatcher() {
  useEffect(() => {
    const check = () => {
      const s = useAppStore.getState();
      if (!s.isSignedIn || !s.preferences.rateAlerts) return;
      s.rateAlerts
        .filter((a) => a.active)
        .forEach((a) => {
          const rate = customerRate(simulatedRate(a.country));
          if (rate >= a.targetRate) {
            const c = getCorridor(a.country);
            s.toggleRateAlert(a.id);
            s.pushNotification({
              category: 'rates',
              title: `${c.currency} rate alert reached`,
              body: `1 QAR now buys ${formatRate(rate)} ${c.currency} (your target: ${formatRate(a.targetRate)}).`,
              link: `/send?country=${a.country}`,
            });
          }
        });
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
}
