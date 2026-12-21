// "Stylist" + the quota line as the nav title (05 T25: no stable subtitle option on SDK 57). The line is the check's
// (02 D12); once 3 or fewer questions are left today they follow it, "· 3 questions left" (the founder, Dec 21).
import { View } from 'react-native';
import { CONTROL_TEXT_MAX_SCALE, KText } from '@/design-system';
import { useLive } from '@/data/useLive';
import { quota } from '@/features/fitcheck/session';
import { t } from '@/i18n/en';
import { stylistSubtitle, subtitleText } from '@/services/quota';
import { useIsPro } from '@/services/entitlements';

export function StylistHeaderTitle() {
  // Re-read when the plan changes too (a purchase on the paywall, #291): Pro has its own line.
  const pro = useIsPro();
  const sub = useLive(['usage', 'fitChecks'], async () => stylistSubtitle(await quota.snapshot()), [pro]);
  const line = sub ? subtitleText(sub) : null;
  return (
    <View style={{ alignItems: 'center' }} accessible accessibilityRole="header" accessibilityLabel={line ? `${t('stylist.title')}, ${line}` : t('stylist.title')}>
      {/* Scales with Dynamic Type up to the controls' cap, like the other bar text. */}
      <KText variant="headline" maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} numberOfLines={1}>
        {t('stylist.title')}
      </KText>
      {line ? (
        <KText variant="caption" weight="500" color="ink3" maxFontSizeMultiplier={CONTROL_TEXT_MAX_SCALE} numberOfLines={2} style={{ textAlign: 'center' }}>
          {line}
        </KText>
      ) : null}
    </View>
  );
}
