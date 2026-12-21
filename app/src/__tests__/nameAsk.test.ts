// SY4.5 · Kit asks for the name once (the founder, Dec 21: "Nudge plus Kit asks"): when he skipped the name on About you,
// Kit's hello carries "What should I call you?" until Save (with a name) or Not now, then never again. Memory store, no
// screen, no network. Profile (CLAUDE.md rule 6): no photo; the band is his own pick (22–25), looks ['smart_casual', 'workwear'].
import { createMemoryStore } from '@/data/memoryStore';
import type { KittedStore } from '@/data/store';
import { KV_LOCAL } from '@/sync/schema';
import { finishSetup, saveAbout } from '@/features/onboarding/aboutStep';
import { dismissNameAsk, markNameSkipped, NAME_ASK_KEY, NAME_SKIPPED_KEY, nameAskShows, saveAskedName } from '@/features/onboarding/nameAskState';
import { counterIds } from '@/services/ids';

const T0 = Date.parse('2026-12-21T09:00:00-05:00');

async function setUp(name: string, skipped = name.trim() === ''): Promise<KittedStore> {
  const store = createMemoryStore();
  await store.init();
  await store.setKv('onboarding.looks', JSON.stringify(['smart_casual', 'workwear']));
  await saveAbout(store, { age: '22-25', name });
  await finishSetup(store, T0, counterIds());
  // About you's Skip for now marks the skip after setup ends (BasicsScreen).
  if (skipped) await markNameSkipped(store, T0);
  return store;
}

const shows = async (s: KittedStore) => nameAskShows(await s.profile.get('me'), await s.getKv(NAME_ASK_KEY), await s.getKv(NAME_SKIPPED_KEY));

describe('SY4.5 · Kit asks for the name once', () => {
  it('shows only after a skip: never before setup, never with a name', async () => {
    expect(nameAskShows(null, null, String(T0))).toBe(false);
    expect(await shows(await setUp(''))).toBe(true);
    expect(await shows(await setUp('   '))).toBe(true);
    expect(await shows(await setUp('Alex'))).toBe(false);
    // No skip, no ask: a restore, a demo seed, or a name typed at setup and later cleared on Style profile.
    expect(await shows(await setUp('', false))).toBe(false);
    const cleared = await setUp('Alex');
    const me = await cleared.profile.get('me');
    await cleared.profile.put({ ...me!, name: null });
    expect(await shows(cleared)).toBe(false);
  });

  it('Save puts the cleaned name on his profile and ends the ask', async () => {
    const s = await setUp('');
    expect(await saveAskedName(s, '  Sam ', T0 + 1000)).toBe('Sam');
    const p = await s.profile.get('me');
    expect([p?.name, p?.ageBand]).toEqual(['Sam', '22-25']);
    expect(await s.getKv(NAME_ASK_KEY)).toBe(String(T0 + 1000));
    expect(await shows(s)).toBe(false);
    // Cut to 30 characters like About you (SY4.2).
    const s2 = await setUp('');
    expect(await saveAskedName(s2, 'C'.repeat(40), T0)).toBe('C'.repeat(30));
  });

  it('a blank Save changes nothing and the ask stays', async () => {
    const s = await setUp('');
    expect(await saveAskedName(s, '   ', T0)).toBeNull();
    expect([(await s.profile.get('me'))?.name ?? null, await s.getKv(NAME_ASK_KEY)]).toEqual([null, null]);
    expect(await shows(s)).toBe(true);
  });

  it('Not now ends the ask for good and leaves the profile alone', async () => {
    const s = await setUp('');
    await dismissNameAsk(s, T0 + 5000);
    expect([(await s.profile.get('me'))?.name ?? null, await shows(s)]).toEqual([null, false]);
    // Clearing the name later on Style profile never brings it back (doneAt stays).
    expect(nameAskShows({ name: null }, await s.getKv(NAME_ASK_KEY), String(T0))).toBe(false);
  });

  it('the answer stays on this phone (never synced)', () => {
    expect(KV_LOCAL).toEqual(expect.arrayContaining([NAME_ASK_KEY, NAME_SKIPPED_KEY]));
  });
});
