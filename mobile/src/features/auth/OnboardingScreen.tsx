import { Icon } from '@/components/ui/Icon';
import { router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View, type ListViewToken } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

const SLIDES = [
  {
    icon: 'flash' as const,
    fg: colors.orange,
    bg: colors.orangeSoft,
    title: 'Send home in minutes',
    body: 'Pay into bank accounts, mobile money wallets or cash pickup points in 16 African countries.',
  },
  {
    icon: 'pricetags' as const,
    fg: colors.blue,
    bg: colors.blueSoft,
    title: 'Clear fees, upfront rates',
    body: 'See the exact fee, the exchange rate and what your family receives before you confirm.',
  },
  {
    icon: 'shield-checkmark' as const,
    fg: colors.primary,
    bg: colors.primarySoft,
    title: 'Protected at every step',
    body: 'Identity checks, a transaction PIN and encrypted storage keep your money and data safe.',
  },
];

/** First-launch intro carousel. */
export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const pageWidth = Math.min(width, 560);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList>(null);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);

  const finish = () => {
    completeOnboarding();
    router.replace('/welcome');
  };

  const next = () => {
    if (index < SLIDES.length - 1) listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    else finish();
  };

  const onViewable = useCallback(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.frame}>
        <View style={styles.top}>
          <Image source={require('../../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="AfriSend" />
          <Pressable onPress={finish} hitSlop={10} accessibilityRole="button">
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <FlatList
          ref={listRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(s) => s.title}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          getItemLayout={(_, i) => ({ length: pageWidth, offset: pageWidth * i, index: i })}
          renderItem={({ item }) => (
            <View style={[styles.slide, { width: pageWidth }]}>
              <View style={[styles.iconRing, { backgroundColor: item.bg }]}>
                <View style={[styles.iconCircle, { backgroundColor: item.fg }]}>
                  <Icon name={item.icon} size={48} color={colors.white} />
                </View>
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
            </View>
          )}
        />

        <View style={styles.bottom}>
          <View style={styles.dots}>
            {SLIDES.map((s, i) => (
              <View key={s.title} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
          <Button label={index === SLIDES.length - 1 ? 'Get started' : 'Next'} icon="arrow-forward" iconPosition="right" onPress={next} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
  logo: { width: 54, height: 55 },
  skip: { color: colors.textMuted, fontWeight: '700', fontSize: font.md },
  slide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xxxl },
  iconRing: { width: 168, height: 168, borderRadius: 84, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xxxl },
  iconCircle: { width: 112, height: 112, borderRadius: 56, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: colors.textStrong, textAlign: 'center' },
  body: { fontSize: font.base, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, lineHeight: 22 },
  bottom: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xl },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.border },
  dotActive: { width: 24, backgroundColor: colors.primary },
});
