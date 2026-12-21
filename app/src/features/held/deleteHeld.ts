// "Delete saved photo" (HCI review 9.1): deleting is its own action and asks first, because the photo can't come back.
// "Later" never reaches here. The photo was never sent, so nothing else is deleted with it.
import { Alert } from 'react-native';
import { fitCheck } from '@/features/fitcheck/session';
import { t } from '@/i18n/en';

export function confirmDeleteHeld(checkId: string): void {
  Alert.alert(t('held.deleteTitle'), t('held.deleteBody'), [
    { text: t('common.cancel'), style: 'cancel' },
    { text: t('held.delete'), style: 'destructive', onPress: () => void fitCheck.dropHeld(checkId) },
  ]);
}
