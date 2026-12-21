// OS5. Group the explanation for VoiceOver and leave both actions independently focusable.
import { router } from 'expo-router';
import { View } from 'react-native';
import { Icon, KButton, KCard, KCardSection, KText, space } from '@/design-system';
import { store } from '@/data/db';
import type { ChatMessage } from '@/data/types';
import { useLive } from '@/data/useLive';
import { t } from '@/i18n/en';
import { newId } from '@/services/ids';
import { sessionClock } from '@/state/session';
import { hasConsent } from './complete';
import { loadOfferState, offerButtonsShow, tapLater } from './firstCheckOffer';

const later = () => {
  void tapLater(store, sessionClock.nowMs(), newId).catch((e: unknown) => console.error('[offer] Later failed', e));
};

export function FirstCheckOfferCard({ readOnly }: { m: ChatMessage; readOnly?: boolean }) {
  const state = useLive(['fitChecks', 'chat', 'kv'], () => loadOfferState(store), []);
  const agreed = useLive(['profile'], () => hasConsent(store), []);
  if (!readOnly && (!state || state.declined || state.laterAt !== null)) return null;
  const buttons = !readOnly && state !== undefined && offerButtonsShow(state);
  const title = t('offer.title');
  const body = t('offer.body');
  const review = buttons && agreed === false ? t('offer.review') : '';
  const count = buttons ? t('offer.count') : '';
  return (
    <View testID="offer-card">
      <KCard>
        <KCardSection>
          <View testID="offer-text" accessible accessibilityLabel={[title, body, review, count].filter(Boolean).join(' ')} style={{ gap: space.xs }}>
            <KText testID="offer-title" variant="headline">
              {title}
            </KText>
            <KText testID="offer-body" variant="subheadline" color="ink2">
              {body}
            </KText>
            {review ? <Note icon="lock" text={review} /> : null}
            {count ? <Note icon="checkFilled" text={count} /> : null}
          </View>
          {buttons ? (
            <View testID="offer-buttons" style={{ gap: space.s, paddingTop: space.xs }}>
              <KButton
                title={t('composer.check')}
                size="regular"
                fullWidth
                icon="camera"
                accessibilityLabel={t('composer.a11y.camera')}
                onPress={() => router.push('/camera')}
              />
              <KButton title={t('offer.later')} kind="secondary" size="regular" fullWidth onPress={later} />
            </View>
          ) : null}
        </KCardSection>
      </KCard>
    </View>
  );
}

function Note({ icon, text }: { icon: 'lock' | 'checkFilled'; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.s, alignItems: 'center', paddingTop: space.xs }}>
      <Icon name={icon} size={16} color="ink2" />
      <KText variant="footnote" color="ink2" style={{ flex: 1 }}>{text}</KText>
    </View>
  );
}
