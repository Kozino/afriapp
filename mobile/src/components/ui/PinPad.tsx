import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font } from '@/theme';

interface PinPadProps {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  error?: boolean;
  /** Shown bottom-left; e.g. biometric unlock. */
  leftAction?: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void };
  onComplete?: (pin: string) => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** Dots + numeric keypad, used for app lock, PIN setup and transfer approval. */
export function PinPad({ value, onChange, length = 6, error, leftAction, onComplete }: PinPadProps) {
  const [shake] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!error) return;
    Animated.sequence(
      [10, -10, 6, -6, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 60, useNativeDriver: true })),
    ).start();
  }, [error, shake]);

  const press = (k: string) => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
    if (value.length >= length) return;
    const next = value + k;
    onChange(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.dots, { transform: [{ translateX: shake }] }]} accessibilityLabel={`${value.length} of ${length} digits entered`}>
        {Array.from({ length }).map((_, i) => (
          <View key={i} style={[styles.dot, i < value.length && styles.dotFilled, error && styles.dotError]} />
        ))}
      </Animated.View>
      <View style={styles.grid}>
        {KEYS.map((k) => (
          <Key key={k} label={k} onPress={() => press(k)} />
        ))}
        {leftAction ? (
          <Pressable style={styles.key} onPress={leftAction.onPress} accessibilityLabel={leftAction.label}>
            <Ionicons name={leftAction.icon} size={28} color={colors.primary} />
          </Pressable>
        ) : (
          <View style={styles.key} />
        )}
        <Key label="0" onPress={() => press('0')} />
        <Pressable style={styles.key} onPress={() => onChange(value.slice(0, -1))} accessibilityLabel="Delete digit">
          <Ionicons name="backspace-outline" size={26} color={colors.textStrong} />
        </Pressable>
      </View>
    </View>
  );
}

function Key({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.key, styles.keyNum, pressed && styles.keyPressed]} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={styles.keyText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 14, marginBottom: 32 },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.primary },
  dotFilled: { backgroundColor: colors.primary },
  dotError: { borderColor: colors.danger, backgroundColor: colors.danger },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: 280, justifyContent: 'space-between', rowGap: 14 },
  key: { width: 80, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32 },
  keyNum: { backgroundColor: colors.primaryTint },
  keyPressed: { backgroundColor: colors.primarySoft },
  keyText: { fontSize: font.xxl, fontWeight: '700', color: colors.textStrong },
});
