// S26. Older setups without an offer still have a direct review action.
import { router } from 'expo-router';
import { View } from 'react-native';
import { KButton, KCard, KCardSection, KText, StylistMessage, space } from '@/design-system';
import { store } from '@/data/db';
import type { ChatMessage } from '@/data/types';
import { useLive } from '@/data/useLive';
import { t } from '@/i18n/en';
import { hasConsent } from './complete';

const review = () => router.push('/sheets/consent');
const example = () => router.push('/sheets/example');

export function NoConsentCard({ m, showHeader, readOnly }: { m: ChatMessage; showHeader?: boolean; readOnly?: boolean }) {
  const agreed = useLive(['profile'], () => hasConsent(store), []);
  const title = t('noConsent.title');
  const body = t('noConsent.body', { provider: t('config.providerDefault') });
  return (
    <View style={{ gap: space.s }}>
      <StylistMessage showHeader={showHeader}>{m.text ?? t('noConsent.greeting')}</StylistMessage>
      {agreed === false && !readOnly ? (
        <KCard>
          <KCardSection>
            <View style={{ gap: space.xs }}>
              <KText variant="headline">{title}</KText>
              <KText variant="subheadline" color="ink2">
                {body}
              </KText>
            </View>
            <View style={{ gap: space.s, paddingTop: space.xs }}>
              <KButton title={t('noConsent.cta')} size="regular" fullWidth onPress={review} />
              <KButton title={t('noConsent.example')} kind="secondary" size="regular" fullWidth onPress={example} />
            </View>
          </KCardSection>
        </KCard>
      ) : null}
    </View>
  );
}

// One acknowledgement and a photo-free route. Once consent changes, retire the recovery action.
export function OfferReply({ off, showHeader, active }: { off: boolean; showHeader: boolean; active: boolean }) {
  const agreed = useLive(['profile'], () => hasConsent(store), []);
  if (off && agreed) return null;
  return (
    <View style={{ gap: space.s }}>
      <StylistMessage showHeader={showHeader}>{t(off ? 'offer.off' : 'offer.laterLine')}</StylistMessage>
      {active && agreed === false ? (
        <KButton title={t('offer.example')} kind="secondary" size="regular" fullWidth onPress={example} />
      ) : null}
    </View>
  );
}
