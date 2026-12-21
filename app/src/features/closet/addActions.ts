// The Closet "+" (C4; DECISIONS-LOG #88, #100): Take photo → the scan camera, Choose photos → the library. iOS shows
// them in the native pull-down menu from the button (AddMenu.ios.tsx, 09-ui-review §7 C8); elsewhere a system alert
// (AddMenu.tsx). Describe it (C4d) joins the list when it's built. Interface review §6.2: the rows are named for what
// they do (a saved photo, not a Closet item) and the menu carries one line saying so (closet.add.menu.note). The
// report would also lead with "Add basics"; that is a new row to a different screen, not a reorder, so it isn't here.
import { t } from '@/i18n/en';

export interface ClosetAddAction {
  label: string;
  href: '/scan' | '/scan?library=1';
  /** SF Symbol for the native menu row. */
  systemImage: 'camera' | 'photo.on.rectangle';
}

/** The line under the menu's rows: what a clothing photo does. */
export const CLOSET_ADD_NOTE = t('closet.add.menu.note');

export const CLOSET_ADD_ACTIONS: readonly ClosetAddAction[] = [
  { label: t('closet.add.menu.photo'), href: '/scan', systemImage: 'camera' },
  { label: t('closet.add.menu.photos'), href: '/scan?library=1', systemImage: 'photo.on.rectangle' },
];
