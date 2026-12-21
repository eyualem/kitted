// T113 · Looks, as the style game (specs/style-game.md; replaces the grid, O2 · 02 D2): 8 "Is this your style?" cards (card 1 teaches the swipe first), then
// "Which is more you?" between his Me's, then "Here's your style". The game lives in the session (styleGameSession):
// this screen draws its stage and sends the taps there. Back undoes one step; on card 1 it goes to Welcome.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KButton, KText, space, useTheme } from '@/design-system';
import { store } from '@/data/db';
import { t } from '@/i18n/en';
import { cardLabel, GameCard } from './GameCard';
import { GameRanking } from './GameRanking';
import { GameResults } from './GameResults';
import { OnboardingNav } from './OnboardingNav';
import { CARD_COUNT, currentCard, mesOf, rankStep, swipeFeedback } from './styleGame';
import {
  answer, back, demoDragDx, getStyleGame, keepGoing, markLeaned, startOrResumeStyleGame, startOver, togglePeek, useStyleGame, type SessionState,
} from './styleGameSession';

export function StyleGameScreen() {
  const session = useStyleGame();
  useEffect(() => {
    void startOrResumeStyleGame(store);
  }, []);
  if (!session) return null;

  const onBack = async () => {
    if ((await back(store)) === 'exit') {
      if (router.canGoBack()) router.back();
      else router.replace('/onboarding/welcome');
    }
  };
  const nav = <OnboardingNav step={2} onBack={() => void onBack()} />;
  if (session.stage === 'results' && session.results) return <GameResults session={session} nav={nav} />;
  return <PlayStage session={session} nav={nav} />;
}

function PlayStage({ session, nav }: { session: SessionState; nav: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const width = Math.max(0, window.width - 2 * space.gutter);
  const g = session.game;
  const step = session.stage === 'ranking' ? rankStep(g) : null;
  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      {nav}
      {step && !step.done ? (
        <ScrollView contentContainerStyle={styles.body}>
          <GameRanking key={`${g.seed}-${g.rounds.length}`} pair={step.pair} mes={mesOf(g).length} width={width} />
        </ScrollView>
      ) : (
        <CardsStage key={g.seed} session={session} width={width} />
      )}
    </View>
  );
}

function CardsStage({ session, width }: { session: SessionState; width: number }) {
  const { isAccessibilitySize: ax } = useTheme();
  const insets = useSafeAreaInsets();
  const g = session.game;
  const look = currentCard(g);
  const index = g.answers.length;
  // The dock's presses, numbered: the card on screen answers the ones made after it showed.
  const [ask, setAsk] = useState<{ me: boolean; n: number } | null>(null);
  const [dragDx] = useState(() => demoDragDx());
  const [lit, setLit] = useState<'me' | 'notMe' | null>(() => (dragDx === undefined ? null : swipeFeedback(dragDx).lit));
  const cardW = Math.min(width, ax ? 240 : 282);

  const peek = () => {
    togglePeek();
    const s = getStyleGame();
    if (s && look) AccessibilityInfo.announceForAccessibility(cardLabel(look, index, s.peek));
  };

  const button = (me: boolean) => (
    <View key={me ? 'me' : 'notme'} testID={me ? 'game-me' : 'game-notme'} style={[ax ? null : styles.flex, lit === (me ? 'me' : 'notMe') ? styles.lit : lit ? styles.unlit : null]}>
      <KButton
        kind="secondary"
        size="large"
        icon={me ? 'check' : 'close'}
        title={t(me ? 'game.me' : 'game.notMe')}
        disabled={session.checking}
        onPress={() => setAsk((a) => ({ me, n: (a?.n ?? 0) + 1 }))}
      />
    </View>
  );

  return (
    <>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.title}>
          {!session.checking && (
            <KText testID="game-progress" variant="subheadline" weight="600" color="ink2">
              {t('game.progress', { n: index + 1, total: CARD_COUNT })}
            </KText>
          )}
          <KText testID="game-title" variant="largeTitle" accessibilityRole="header">
            {t('game.title')}
          </KText>
          <KText testID="game-line" variant="body" color="ink2">
            {t('game.line')}
          </KText>
        </View>
        {session.checking ? (
          <FastCheck width={cardW} />
        ) : look ? (
          <View style={styles.cardSlot}>
            <GameCard
              key={`${g.seed}-${index}`}
              ask={ask}
              look={look}
              index={index}
              peek={session.peek}
              leaned={session.leaned}
              dragDx={dragDx}
              width={cardW}
              focusOnMount={index > 0}
              leanArmed={session.leanArmed}
              onAnswer={(me, fast) => void answer(store, me, fast)}
              onPeek={peek}
              onLeaned={markLeaned}
              onLit={setLit}
            />
          </View>
        ) : null}
        {!session.checking && (
          <KText testID="game-hint" variant="subheadline" color="ink2" style={styles.center}>
            {t('game.hint')}
          </KText>
        )}
      </ScrollView>
      {/* No on the left (it mirrors the swipe); at accessibility sizes stacked, Yes on top. */}
      <View style={[styles.dock, { flexDirection: ax ? 'column' : 'row', paddingBottom: Math.max(insets.bottom, space.l) }]}>
        {ax ? [button(true), button(false)] : [button(false), button(true)]}
      </View>
    </>
  );
}

/** FS4: after three fast No's from card 1, a check before card 4. */
function FastCheck({ width }: { width: number }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.check, { width, backgroundColor: colors.surface, borderColor: colors.line }]}>
      <KText variant="headline" weight="600" style={styles.center}>
        {t('game.check.line')}
      </KText>
      <KButton title={t('game.check.startOver')} onPress={startOver} />
      <KButton kind="secondary" title={t('game.check.keepGoing')} onPress={keepGoing} />
    </View>
  );
}

const styles = StyleSheet.create({
  cardSlot: { alignSelf: 'center' },
  check: { alignSelf: 'center', borderWidth: 1, borderRadius: 18, borderCurve: 'continuous', padding: space.xl, gap: space.m },
  root: { flex: 1 },
  body: { paddingHorizontal: space.gutter, paddingTop: space.s, paddingBottom: space.xl, gap: space.l },
  title: { gap: space.xs },
  center: { textAlign: 'center' },
  dock: { paddingHorizontal: space.gutter, paddingTop: space.s, gap: space.s },
  flex: { flex: 1 },
  lit: { transform: [{ scale: 1.04 }] },
  unlit: { opacity: 0.55 },
});
