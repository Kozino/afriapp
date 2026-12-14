import { Icon, type IconName } from '@/components/ui/Icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { config } from '@/constants/config';
import { useT, type TranslationKey } from '@/i18n';
import { useAppStore } from '@/store/appStore';
import { colors, font, radius, spacing } from '@/theme';

const AUTO_SCROLL_MS = 4500;

const SLIDES: { image: number; badge: string; titleKey: TranslationKey; subtitle: string }[] = [
  {
    image: require('../../../assets/images/hero-1.jpg'),
    badge: 'Built for Africans living in Qatar',
    titleKey: 'connectingHearts',
    subtitle: 'Send money from Qatar to 16 African countries, with the fee and rate shown upfront.',
  },
  {
    image: require('../../../assets/images/hero-3.jpg'),
    badge: 'Bank, mobile money & cash pickup',
    titleKey: 'directToMobile',
    subtitle: 'Pay into Access Bank, M-Pesa, MTN MoMo, Wave and more.',
  },
  {
    image: require('../../../assets/images/hero-2.jpg'),
    badge: 'Designed for QCB compliance',
    titleKey: 'secureFast',
    subtitle: 'Identity verification, transaction PINs and encrypted data from day one.',
  },
];

export default function WelcomeScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const pageWidth = Math.min(width, 560);
  const heroHeight = Math.round(Math.min(height * 0.5, 460));
  const [active, setActive] = useState(0);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const loadDemoAccount = useAppStore((s) => s.loadDemoAccount);
  const [loadingDemo, setLoadingDemo] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % SLIDES.length;
        scrollRef.current?.scrollTo({ x: next * pageWidth, animated: true });
        return next;
      });
    }, AUTO_SCROLL_MS);
    return () => clearInterval(id);
  }, [pageWidth]);

  const openDemo = async () => {
    setLoadingDemo(true);
    await loadDemoAccount();
    setLoadingDemo(false);
    router.replace('/');
  };

  return (
    <View style={styles.container}>
      <View style={[styles.frame, { maxWidth: 560 }]}>
        <View style={{ height: heroHeight }}>
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setActive(Math.round(e.nativeEvent.contentOffset.x / pageWidth))}
            scrollEventThrottle={16}
          >
            {SLIDES.map((s) => (
              <View key={s.badge} style={{ width: pageWidth, height: heroHeight }}>
                <Image source={s.image} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
                <LinearGradient colors={['rgba(11,138,94,0.05)', 'rgba(11,138,94,0.35)', 'rgba(8,115,80,0.95)']} style={StyleSheet.absoluteFill} />
                <View style={[styles.heroContent, { paddingTop: insets.top + spacing.lg }]}>
                  <View style={styles.badge}>
                    <Icon name="sparkles" size={12} color={colors.white} />
                    <Text style={styles.badgeText}>{s.badge}</Text>
                  </View>
                  <View style={{ flex: 1 }} />
                  <Text style={styles.heroTitle}>{t(s.titleKey)}</Text>
                  <Text style={styles.heroSubtitle}>{s.subtitle}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.dots}>
            {SLIDES.map((s, i) => (
              <View key={s.badge} style={[styles.dot, i === active && styles.dotActive]} />
            ))}
          </View>
        </View>

        <View style={[styles.panel, { paddingBottom: insets.bottom + spacing.lg }]}>
          <Image source={require('../../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="AfriSend" />
          <View style={styles.features}>
            <Feature icon="flash" color={colors.orange} bg={colors.orangeSoft} title={t('instantDelivery')} desc={t('fundsArriveInMinutes')} />
            <Feature icon="lock-closed" color={colors.blue} bg={colors.blueSoft} title={t('secureVault')} desc={t('endToEndEncryption')} />
          </View>
          <Button label={t('createNewAccount')} onPress={() => router.push('/create-account')} />
          <Button label={t('loginToAccount')} variant="outline" onPress={() => router.push('/login')} style={{ marginTop: spacing.md }} />
          {config.isDemo ? (
            <Button
              label="Explore the demo account"
              variant="ghost"
              icon="play-circle-outline"
              onPress={openDemo}
              loading={loadingDemo}
              style={{ marginTop: spacing.xs }}
              testID="explore-demo"
            />
          ) : null}
          <View style={styles.links}>
            <Link href="/faq" style={styles.link}>
              Help
            </Link>
            <Text style={styles.sep}>•</Text>
            <Link href={{ pathname: '/legal/[doc]', params: { doc: 'terms' } }} style={styles.link}>
              Terms
            </Link>
            <Text style={styles.sep}>•</Text>
            <Link href={{ pathname: '/legal/[doc]', params: { doc: 'privacy' } }} style={styles.link}>
              Privacy
            </Link>
          </View>
        </View>
      </View>
    </View>
  );
}

function Feature({ icon, title, desc, color, bg }: { icon: IconName; title: string; desc: string; color: string; bg: string }) {
  return (
    <View style={[styles.feature, { backgroundColor: bg }]}>
      <View style={styles.featureIcon}>
        <Icon name={icon} size={16} color={color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDesc}>{desc}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primaryDark },
  frame: { flex: 1, width: '100%', alignSelf: 'center', backgroundColor: colors.surface },
  heroContent: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: 44 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: 'rgba(249,115,22,0.92)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  badgeText: { color: colors.white, fontSize: font.xs, fontWeight: '700' },
  heroTitle: { color: colors.white, fontSize: 28, fontWeight: '800', lineHeight: 34 },
  heroSubtitle: { color: '#D1FAE5', fontSize: font.md, marginTop: spacing.sm, lineHeight: 20 },
  dots: { position: 'absolute', bottom: 18, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 22, backgroundColor: colors.white },
  panel: { flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -20, paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  logo: { width: 120, height: 46, alignSelf: 'center', marginBottom: spacing.md },
  features: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
  feature: { flex: 1, flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.primaryTint, padding: spacing.md, borderRadius: radius.md },
  featureIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  featureTitle: { fontSize: font.sm, fontWeight: '800', color: colors.textStrong },
  featureDesc: { fontSize: font.xs, color: colors.textMuted },
  links: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: 'auto', paddingTop: spacing.lg },
  link: { color: colors.textMuted, fontSize: font.sm, fontWeight: '600' },
  sep: { color: colors.textSubtle },
});
