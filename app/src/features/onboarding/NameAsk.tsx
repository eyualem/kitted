// SY4.5: Kit's one-time "What should I call you?" under its first message in Stylist, after Skip for now on About you. Save puts the name on his profile (the live greeting then says "Hi {name}"); Not now ends the ask. Renders
// nothing once either happened, when he has a name, or before his profile exists.
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { KButton, KText, space, TextLink, useTheme } from '@/design-system';
import { CONTROL_TEXT_MAX_SCALE, size } from '@/design-system/tokens';
import { textStyles } from '@/design-system/typography';
import { store } from '@/data/db';
import { useLive } from '@/data/useLive';
import { showToast } from '@/features/toast/toast';
import { t } from '@/i18n/en';
import { sessionClock } from '@/state/session';
import { NAME_MAX } from './aboutStep';
import { dismissNameAsk, NAME_ASK_KEY, NAME_SKIPPED_KEY, nameAskShows, saveAskedName } from './nameAskState';

export function NameAsk() {
  const { colors } = useTheme();
  const profile = useLive(['profile'], () => store.profile.get('me'), []);
  const doneAt = useLive(['kv'], () => store.getKv(NAME_ASK_KEY), [], NAME_ASK_KEY);
  const skippedAt = useLive(['kv'], () => store.getKv(NAME_SKIPPED_KEY), [], NAME_SKIPPED_KEY);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  // Hidden while either read is still loading (undefined), so it never flashes for someone who has a name.
  if (profile === undefined || doneAt === undefined || skippedAt === undefined || !nameAskShows(profile, doneAt, skippedAt)) return null;
  const blank = name.trim() === '';

  const save = async () => {
    if (blank || busy) return;
    setBusy(true);
    try {
      const saved = await saveAskedName(store, name, sessionClock.nowMs());
      if (saved) showToast(t('nameAsk.saved', { name: saved }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.box}>
      <KText variant="subheadline" weight="600" accessibilityRole="header">
        {t('nameAsk.title')}
      </KText>
      <TextInput
        testID="name-ask-input"
        value={name}
        onChangeText={setName}
        placeholder={t('onb.about.namePlaceholder')}
        placeholderTextColor={colors.ink3}
        accessibilityLabel={t('nameAsk.title')}
        maxLength={NAME_MAX}
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={() => void save()}
        allowFontScaling
        maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE}
        style={[styles.input, { color: colors.ink, backgroundColor: colors.bg, borderColor: colors.line }]}
      />
      <View style={styles.row}>
        <KButton title={t('nameAsk.save')} size="regular" disabled={blank || busy} onPress={() => void save()} />
        <TextLink title={t('nameAsk.notNow')} color="ink2" onPress={() => void dismissNameAsk(store, sessionClock.nowMs())} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingTop: space.s, gap: space.s },
  input: { borderWidth: 1, borderRadius: 22, borderCurve: 'continuous', minHeight: size.hit, paddingHorizontal: space.l, paddingVertical: space.s, fontSize: textStyles.body.fontSize },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.l, flexWrap: 'wrap' },
});
