// S17h after 4 a.m. (02, #281; HCI review 9.1): "Use today's check on your photo from {date}?" with Score this photo /
// Later / Delete saved photo, under the stylist's line. Posted by offerHeld at launch or a foreground; nothing is read or
// sent until he taps Score this photo (ruling 27). Later hides the question and keeps the photo; Delete saved photo asks
// first, then deletes it (it was never sent). Gone once the photo is scored (its card moves to today) or deleted.
import { View } from 'react-native';
import { KButton, StylistMessage } from '@/design-system';
import { store } from '@/data/db';
import { useLive } from '@/data/useLive';
import { scoreHeldPhoto } from '@/features/camera/startCheck';
import { fitCheck } from '@/features/fitcheck/session';
import { sessionClock } from '@/state/session';
import { heldReadyContent } from './content';
import { confirmDeleteHeld } from './deleteHeld';

export function HeldReadyCard({ checkId, showHeader, readOnly = false }: { checkId: string; showHeader: boolean; readOnly?: boolean }) {
  const row = useLive(['fitChecks'], () => store.fitChecks.get(checkId), [checkId], checkId);
  // Other photos still waiting (one decision at a time; this says there are more).
  const others = useLive(['fitChecks'], async () => (await store.fitChecks.all()).filter((r) => r.status === 'held' && r.id !== checkId).length, [checkId]);
  const c = heldReadyContent(row, { zone: sessionClock.offset, others: others ?? 0 });
  if (!c) return null;
  return (
    <StylistMessage
      showHeader={showHeader}
      footer={readOnly ? null : (
        <View style={{ paddingTop: 6, gap: 8, alignItems: 'flex-start' }}>
          <KButton title={c.score} size="regular" onPress={() => void scoreHeldPhoto(checkId)} />
          <KButton title={c.later} kind="secondary" size="regular" onPress={() => void fitCheck.deferHeld(checkId)} />
          <KButton title={c.delete} kind="secondary" size="regular" onPress={() => confirmDeleteHeld(checkId)} />
        </View>
      )}
    >
      {c.more ? `${c.text}\n${c.more}` : c.text}
    </StylistMessage>
  );
}
