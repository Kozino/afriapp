import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

const STEPS = ['Checking transfer details', 'Debiting your AfriSend wallet', 'Sending to the payout partner'];

/** Animated hand-off between "confirm" and the result screen. */
export default function ProcessingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tx = useAppStore((s) => s.transactions.find((t) => t.id === id));
  const settleTransfer = useAppStore((s) => s.settleTransfer);
  const [step, setStep] = useState(0);
  const [pulse] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    const t1 = setTimeout(() => setStep(1), 900);
    const t2 = setTimeout(() => setStep(2), 1800);
    const done = setTimeout(() => {
      // Mock payout partner confirms after a short delay.
      if (id) settleTransfer(id);
      router.replace({ pathname: '/send/success', params: { id } });
    }, 3000);
    return () => {
      loop.stop();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(done);
    };
  }, [id, pulse, settleTransfer]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.ring, { transform: [{ scale: pulse }] }]}>
        <View style={styles.circle}>
          <Ionicons name="paper-plane" size={42} color={colors.white} />
        </View>
      </Animated.View>
      <Text style={styles.title}>Sending your money</Text>
      <Text style={styles.subtitle}>
        {tx?.beneficiary ? `To ${tx.beneficiary.fullName}. ` : ''}Please keep the app open.
      </Text>
      <View style={styles.steps}>
        {STEPS.map((s, i) => (
          <View key={s} style={styles.step}>
            <Ionicons name={i < step ? 'checkmark-circle' : i === step ? 'ellipse' : 'ellipse-outline'} size={20} color={i <= step ? colors.mint : 'rgba(255,255,255,0.35)'} />
            <Text style={[styles.stepText, i <= step && { color: colors.white }]}>{s}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl },
  ring: { width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(167,243,208,0.15)', alignItems: 'center', justifyContent: 'center' },
  circle: { width: 104, height: 104, borderRadius: 52, backgroundColor: colors.primaryMid, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.white, fontSize: font.xxl, fontWeight: '800', marginTop: spacing.xxl },
  subtitle: { color: colors.mint, fontSize: font.md, marginTop: spacing.sm, textAlign: 'center' },
  steps: { marginTop: spacing.xxxl, gap: spacing.md, backgroundColor: 'rgba(255,255,255,0.06)', padding: spacing.lg, borderRadius: radius.lg, alignSelf: 'stretch', maxWidth: 420, width: '100%', marginHorizontal: 'auto' },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepText: { color: 'rgba(255,255,255,0.5)', fontSize: font.md, fontWeight: '600' },
});
