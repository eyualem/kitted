// SY4.5 (the founder, Dec 21: "Nudge plus Kit asks"): About you nudges for a first name, with Skip for now. Skipped,
// Kit asks once on its first message in Stylist: "What should I call you?" with Save and Not now. Either answer ends
// it for good on this phone. The name goes to his profile like About you's (cleanName: trimmed, 30 characters), and
// like every name it never leaves the phone (SY4.4).
import type { KittedStore } from '@/data/store';
import { cleanName } from './aboutStep';

/** kv: when he saved a name or tapped Not now here (String(epoch ms)). This phone's only (sync/schema.ts). */
export const NAME_ASK_KEY = 'nameAsk.doneAt';

/** kv: when he tapped Skip for now on About you (String(epoch ms)). Only a skip starts the ask: a name typed at setup
 *  and later cleared, a restore, or a demo seed never does. This phone's only (sync/schema.ts). */
export const NAME_SKIPPED_KEY = 'nameAsk.skippedAt';

/** Kit asks only after Skip for now, while he has a profile with no name and hasn't answered the ask yet. */
export function nameAskShows(profile: { name?: string | null } | null | undefined, doneAt: string | null, skippedAt: string | null): boolean {
  return !!profile && skippedAt !== null && cleanName(profile.name) === null && doneAt === null;
}

/** Skip for now on About you: the ask may show in Stylist. */
export async function markNameSkipped(store: Pick<KittedStore, 'setKv'>, nowMs: number): Promise<void> {
  await store.setKv(NAME_SKIPPED_KEY, String(nowMs));
}

/** Save: the cleaned name on his profile, and the ask ends. Returns the saved name, or null when there was nothing to
 *  save (blank, spaces only, or no profile), in which case the ask stays. */
export async function saveAskedName(store: Pick<KittedStore, 'profile' | 'setKv'>, raw: string, nowMs: number): Promise<string | null> {
  const name = cleanName(raw);
  if (name === null) return null;
  const me = await store.profile.get('me');
  if (!me) return null;
  await store.profile.put({ ...me, name });
  await store.setKv(NAME_ASK_KEY, String(nowMs));
  return name;
}

/** Not now: the ask ends; the profile is untouched. Style profile → Basics still sets a name any time. */
export async function dismissNameAsk(store: Pick<KittedStore, 'setKv'>, nowMs: number): Promise<void> {
  await store.setKv(NAME_ASK_KEY, String(nowMs));
}
