// The agreement (02 D4; text from inputs/app-store-and-age-rules.md §3, ruling 16). Two ways in: inside the camera,
// the first time he opens it without having agreed ("Agree" turns the same screen into the camera); and as a sheet
// with an X (You › Privacy, the "Turn on fit checks" card, or a photo that was held back). Nothing is pre-checked: only
// "Agree" counts, and "Not now" is the same size. The privacy-policy link waits for PRIVACY_URL (config/links.ts)
// rather than leading nowhere. Since T39 (specs/onboarding-screens.md OS3) setup has no agreement step, the intro is
// plain text (no Kit bubble), and declining a first check posts one acknowledgement
// (declineAgreement). Only camera entry promises to open the camera.
import { SheetScaffold } from '@/features/sheet/SheetScaffold';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconButton, KButton, KCard, KText, TextLink, space, useTheme } from '@/design-system';
import * as WebBrowser from 'expo-web-browser';
import { PRIVACY_URL } from '@/config/links';
import { store } from '@/data/db';
import { t, type StringKey } from '@/i18n/en';
import { newId } from '@/services/ids';
import { sessionClock } from '@/state/session';
import { dropAfterConsent, resumeAfterConsent } from '@/features/camera/startCheck';
import { giveConsent } from './complete';
import { declineAgreement } from './firstCheckOffer';

type Row = { icon: string; title: StringKey; lines: StringKey[] };
const ROWS: Row[] = [
  { icon: 'face.dashed', title: 'onb.consent.sentTitle', lines: ['onb.consent.sent1', 'onb.consent.sent2'] },
  { icon: 'hand.raised', title: 'onb.consent.questions', lines: ['onb.consent.sent3'] },
  { icon: 'iphone', title: 'onb.consent.notTitle', lines: ['onb.consent.notBody'] },
];

/** After "Agree" (sheet only): 'camera' opens it; 'close' just closes (You › Privacy); 'resume' closes and scores the
 *  photo that was waiting for the agreement (startCheck). In the camera (`onAgreed`), the camera takes over in place. */
export type AfterAgree = 'camera' | 'close' | 'resume';

export function ConsentScreen({ mode, after = 'camera', onAgreed }: { mode: 'sheet' | 'camera'; after?: AfterAgree; onAgreed?: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const header = t(after === 'close' ? 'onb.consent.otherHeader' : 'onb.consent.header');
  const intro = t(after === 'camera' ? 'onb.consent.introLater' : after === 'resume' ? 'onb.consent.resumeIntro' : 'onb.consent.otherIntro');
  const agree = t(after === 'camera' ? 'onb.consent.agreeLater' : after === 'resume' ? 'onb.consent.agreeResume' : 'onb.consent.agreeClose');
  // A photo held for the agreement is dropped however the sheet closes without "Agree" (X, Not now, a swipe down).
  useEffect(() => (after === 'resume' ? dropAfterConsent : undefined), [after]);

  const finish = async (consent: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      await save(consent);
    } catch (e: unknown) {
      // A failed save leaves him on this screen with both buttons working again (the gate opens only after every write).
      console.error('Consent save failed', e);
    } finally {
      setBusy(false);
    }
  };

  const save = async (consent: boolean) => {
    const now = sessionClock.nowMs();
    if (!consent && (mode === 'camera' || after === 'camera')) return decline();
    if (mode === 'camera') {
      await giveConsent(store, now);
      return onAgreed?.();
    }
    if (consent) await giveConsent(store, now);
    router.back();
    if (consent && after === 'resume') resumeAfterConsent();
    if (consent && after === 'camera') setTimeout(() => router.push('/camera'), 350);
  };

  // Not now or the X in the camera or its example sheet: after a new setup, Stylist says how to turn fit checks on (once); then close.
  const decline = async () => {
    try {
      await declineAgreement(store, sessionClock.nowMs(), newId);
    } catch (e: unknown) {
      console.error('Consent decline failed', e);
    }
    router.back();
  };
  const close = () => {
    if (mode === 'camera' || after === 'camera') {
      if (busy) return;
      setBusy(true);
      void decline().finally(() => setBusy(false));
      return;
    }
    router.back();
  };

  const rows = (
    <KCard>
      {mode !== 'sheet' ? <KText variant="headline" accessibilityRole="header" style={styles.cardHeader}>
        {header}
      </KText> : null}
      {ROWS.map((r, i) => (
        <View
          key={r.title}
          style={[styles.row, i > 0 && { borderTopWidth: 1, borderTopColor: colors.line }]}
          accessible
          accessibilityLabel={[t(r.title), ...r.lines.map(key => t(key))].join('. ')}
        >
          <View style={{ width: 23.5, paddingTop: 1 }}>
            <Icon name={r.icon as never} size={19.5} color="accent" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <KText variant="subheadline" weight="600">{t(r.title)}</KText>
            {r.lines.map(key => <KText key={key} variant="subheadline" color="ink2">{t(key)}</KText>)}
          </View>
        </View>
      ))}
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)}
        style={[styles.row, { alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, minHeight: 48 }]}>
        <Icon name="lock" size={19} color="accent" />
        <KText variant="subheadline" weight="600" style={{ flex: 1 }}>{t('onb.consent.keptTitle')}</KText>
        <Icon name={expanded ? 'chevronDown' : 'plus'} size={16} color="ink2" />
      </Pressable>
      {expanded ? (
        <View style={{ gap: space.s, paddingHorizontal: 17, paddingBottom: 16 }}>
          <KText variant="subheadline">{t('onb.consent.kept1')}</KText>
          <KText variant="subheadline">{t('onb.consent.kept3')}</KText>
          <KText variant="subheadline">{t('onb.consent.kept2')}</KText>
        </View>
      ) : null}
    </KCard>
  );

  const content = (
    <>
      {/* Plain text, no Kit bubble (T39, OS3). */}
      <KText testID="consent-intro" variant="body" color="ink">
        {intro}
      </KText>
      {rows}
      <KText variant="footnote" color="ink2" style={{ paddingHorizontal: 4 }}>
        {t('onb.consent.aiTitle')} {t('onb.consent.aiBody')}
      </KText>
      <KText variant="footnote" color="ink3" style={{ paddingHorizontal: 4 }}>
        {t('onb.consent.footerPath')}
      </KText>
      {PRIVACY_URL ? (
        <View style={styles.links}>
          <TextLink title={t('acct.privacy')} color="ink2" onPress={() => void WebBrowser.openBrowserAsync(PRIVACY_URL!)} />
        </View>
      ) : null}
    </>
  );
  const actions = (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, space.l), borderTopColor: colors.line }]}>
      <KButton title={agree} onPress={() => void finish(true)} disabled={busy} />
      <KButton title={t('onb.consent.notNow')} kind="secondary" onPress={() => void finish(false)} disabled={busy} />
    </View>
  );
  if (mode === 'sheet') {
    return (
      <SheetScaffold title={header} onClose={close}>
        {content}
        {actions}
      </SheetScaffold>
    );
  }
  return (
    <View style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top }]}>
      <View style={styles.closeRow}>
        <IconButton icon="close" label={t('common.close')} onPress={close} />
      </View>
      <ScrollView contentContainerStyle={styles.thread}>{content}</ScrollView>
      {actions}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  closeRow: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.gutter },
  thread: { paddingHorizontal: space.gutter, paddingTop: space.m, paddingBottom: space.xl, gap: space.m },
  cardHeader: { paddingTop: 13, paddingHorizontal: 17 },
  row: { flexDirection: 'row', gap: 13, paddingVertical: 13, paddingHorizontal: 17 },
  // A hairline over the dock so the scrolling text doesn't end in a hard cut under the buttons (09 UI review).
  dock: { paddingHorizontal: space.gutter, paddingTop: space.s, gap: 8, borderTopWidth: StyleSheet.hairlineWidth },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, paddingHorizontal: 4 },
});
