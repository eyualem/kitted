// Local, read-only preview. The disclosure is separate from the spoken score and never opens a chat.
import { SheetScaffold } from '@/features/sheet/SheetScaffold';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  KButton, KCard, KCardSection, KText, ScoreBlock, Seam, StylistMessage, TagLine,
  space, spokenScore, useTheme,
} from '@/design-system';
import { scoreWordLabel } from '@/design-system/score';
import { t } from '@/i18n/en';
import { store } from '@/data/db';
import { DrawnOutfitBubble } from './DrawnOutfit';
import { welcomeExample } from './welcomeExample';
import { exampleCheck } from './exampleCheck';
import { drawnOutfitA11y, drawnPieces } from './outfitDrawing';
import { OnboardingNav } from './OnboardingNav';

/** `sheet`: from S26's "See an example" after onboarding (09-ui-review §20.8 G23): an X closes it, and "Check my own
 *  fit" closes it and opens the agreement as a sheet. */
export function ExampleCheckScreen({ mode = 'screen' }: { mode?: 'screen' | 'sheet' }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const sheet = mode === 'sheet';
  const fromConsent = from === 'consent' || sheet;
  const [why, setWhy] = useState(false);
  const ex = exampleCheck();
  // Only use the approved narration for the matching example. Other readings keep their own fix.
  const garments = ex?.reading.garments ?? [];
  const shoeSwap = welcomeExample()?.swapSlot === 'shoes' &&
    garments.some(g => g.subcategory === 'chunky_sneaker' && g.condition === 'pilled_or_worn') &&
    garments.some(g => g.subcategory === 'denim_jacket' && g.length === 'mid_fly') &&
    garments.some(g => g.subcategory === 'drawstring_trousers' && g.leg_shape === 'relaxed');
  const summary = shoeSwap ? t('onb.example.summary') : '';
  const fix = shoeSwap ? t('onb.example.swap') : ex?.fixes[0]?.copy;
  const pieces = ex ? drawnPieces(ex.reading) : [];

  const back = () => (router.canGoBack() ? router.back() : router.replace('/onboarding/welcome'));
  const go = () => {
    if (sheet) {
      router.back();
      setTimeout(() => router.push('/sheets/consent'), 350);
      return;
    }
    if (fromConsent) return back();
    void store.setKv('onboarding.step', 'looks');
    router.push('/onboarding/looks');
  };

  const content = (
    <>
      <StylistMessage showHeader>{shoeSwap && !fromConsent ? t('onb.example.before') : t('onb.example.intro')}</StylistMessage>
      {ex && pieces.length > 0 ? (
        <View style={{ alignSelf: 'flex-end' }}>
          <DrawnOutfitBubble
            testID="example-bubble"
            pieces={pieces}
            occasion={t('onb.welcome.cardOccasion')}
            time={t('onb.example.time')}
            label={drawnOutfitA11y(pieces, t('onb.welcome.cardOccasion'))}
          />
        </View>
      ) : null}
      {ex ? (
        <View testID="example-card">
          <KCard>
            <View
              testID="example-score"
              accessible
              accessibilityLabel={t('onb.example.a11y', {
                occasion: t('onb.welcome.cardOccasion'), score: spokenScore(ex.score), word: scoreWordLabel(ex.score), summary,
              }).trim()}
            >
              <KCardSection gap={space.xs} paddingVertical={space.m}>
                <TagLine left={t('onb.example.tag')} />
                <ScoreBlock score={ex.score} verdict={summary || undefined} showOutOf={false} numeralSize={62} />
              </KCardSection>
            </View>
            {fix ? (
              <>
                <Seam />
                <KCardSection gap={space.xs} paddingVertical={space.m}>
                  <KText variant="body" weight="600">{t('onb.example.action')}</KText>
                  <KText variant="body">{fix}</KText>
                </KCardSection>
              </>
            ) : null}
            {shoeSwap ? (
              <>
                <Seam />
                <KCardSection gap={0} paddingVertical={0}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('onb.example.whyShoes')}
                    accessibilityState={{ expanded: why }}
                    onPress={() => setWhy(open => !open)}
                    style={({ pressed }) => [styles.disclosure, pressed && { opacity: 0.6 }]}
                  >
                    <KText variant="subheadline" weight="600" style={{ flexShrink: 1 }}>{t('onb.example.whyShoes')}</KText>
                    <KText variant="title3">{why ? '−' : '+'}</KText>
                  </Pressable>
                  {why ? (
                    <KText variant="subheadline" color="ink2" style={{ paddingBottom: space.m }}>
                      {t('onb.example.reason')}
                    </KText>
                  ) : null}
                </KCardSection>
              </>
            ) : null}
          </KCard>
        </View>
      ) : null}
      <View testID="example-note" style={{ paddingHorizontal: 4 }}>
        <KText variant="footnote" color="ink3">
          {t('onb.example.note')}
        </KText>
      </View>
    </>
  );
  const actions = (
    <View testID="example-dock" style={[styles.dock, { paddingBottom: Math.max(insets.bottom, space.l), borderTopColor: colors.line }]}>
      <KButton title={fromConsent ? t('onb.example.ctaOwn') : t('onb.welcome.start')} onPress={go} />
    </View>
  );
  if (sheet) {
    return (
      <SheetScaffold title={t('onb.example.tag')}>
        {content}
        {actions}
      </SheetScaffold>
    );
  }
  return (
    <View testID="example-root" style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <OnboardingNav onBack={back} />
      <ScrollView contentContainerStyle={styles.thread}>{content}</ScrollView>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  disclosure: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.s },
  thread: { paddingHorizontal: space.gutter, paddingTop: space.xs, paddingBottom: space.xl, gap: space.m },
  dock: { paddingHorizontal: space.gutter, paddingTop: space.s, borderTopWidth: StyleSheet.hairlineWidth },
});
