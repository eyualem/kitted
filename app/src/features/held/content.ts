// What the Limit card (02 D19 S17), its saved state (S17h) and the after-4-am question say, from the held check and today's quota. Pure, so the
// card's words are tested without rendering it (#280). Copy from the deck (limit.*, held.*). On the beta (FP7) the card
// has its own words and one button, and never an upgrade, whatever the paywall's switch says.
import { paywallOn } from '@/features/paywall/switch';
import type { ZoneOffset } from '@kitted/core';
import type { FitCheckRow } from '@/data/types';
import { longDate } from '@/i18n/format';
import { t } from '@/i18n/en';
import { LIMITS, questionsLeft, type QuotaSnapshot } from '@/services/quota';

/** A phrase as a spoken sentence: "After 4 a.m." keeps its one period, "Resets" gets one. */
export const spoken = (s: string): string => (s.endsWith('.') ? s : `${s}.`);

export interface LimitCardContent {
  /** 'limit': S17, just posted (or ignored); 'saved': S17h, after "Save for tomorrow". */
  state: 'limit' | 'saved';
  tag: string;
  tagRight: string;
  /** S17's headline; null on S17h. */
  title: string | null;
  body: string;
  /** "Save for tomorrow" (S17 only). */
  save: string | null;
  /** "Try Pro · 1 week free" / "Try Pro" (S17 only, once the paywall exists). */
  tryPro: string | null;
  /** "Delete saved photo" (S17h only). */
  dontScore: string | null;
  /** "Discard photo" (S17 only): drops the photo instead of saving it. */
  discard: string | null;
  /** The card as one VoiceOver element. */
  a11y: string;
}

/** null when the check isn't held (it was scored, or he said Don't score it). */
export function limitCardContent(
  row: Pick<FitCheckRow, 'status' | 'details'>,
  quota: Pick<QuotaSnapshot, 'questionsUsed' | 'questionLimit' | 'recheckOpen' | 'tier'>,
  o: { paywallBuilt?: boolean; trialUsed?: boolean } = {},
): LimitCardContent | null {
  if (row.status !== 'held') return null;
  const beta = quota.tier === 'beta';
  if (row.details.held?.saved) {
    const body = t(beta ? 'held.body.beta' : 'held.body');
    return {
      state: 'saved', tag: t('held.tag'), tagRight: t('held.tagWhen'), title: null, body, save: null, tryPro: null, dontScore: t('held.dontScore'), discard: null,
      a11y: `${t('held.tag')}. ${spoken(t('held.tagWhen'))} ${body}`,
    };
  }
  if (beta) {
    // FP7 gives the body exactly: no questions-left or re-check sentence, and one button.
    const title = t('limit.beta.title', { n: LIMITS.betaChecks });
    const body = t('limit.beta.body');
    return {
      state: 'limit', tag: t('limit.tag'), tagRight: t('limit.resets'), title, body, save: t('limit.save'), tryPro: null, dontScore: null, discard: t('limit.discard'),
      a11y: `${t('limit.tag')}. ${title} ${body}`,
    };
  }
  const left = questionsLeft(quota);
  const base = left > 0 ? t('limit.body', { n: left }) : t('limit.bodyNoQuestions');
  const body = quota.recheckOpen ? `${base} ${t('limit.recheckStill')}` : base;
  const tryPro = (o.paywallBuilt ?? paywallOn()) ? t(o.trialUsed ? 'limit.proNoTrial' : 'limit.pro') : null;
  return {
    state: 'limit', tag: t('limit.tag'), tagRight: t('limit.resets'), title: t('limit.title'), body, save: t('limit.save'), tryPro, dontScore: null, discard: t('limit.discard'),
    a11y: `${t('limit.tag')}. ${t('limit.title')} ${body}`,
  };
}

export interface HeldReadyContent {
  /** Names the photo by the day it was taken; never "last night" (it may be days old). */
  text: string;
  /** "1 more saved photo is waiting after this one." when others are held; else null. */
  more: string | null;
  score: string;
  later: string;
  /** Deletes the saved photo (a separate, confirmed action; "Later" only hides the question). */
  delete: string;
}

/** S17h after 4 a.m.: asks about one held photo, by its capture date, with Score this photo / Later / Delete saved photo,
 *  while it is still held, he's been asked (offerHeld) and hasn't said Later since; null once scored, deleted or deferred.
 *  `o.zone`: the clock's offset, for the date; `o.others`: other photos still held. */
export function heldReadyContent(
  row: Pick<FitCheckRow, 'status' | 'details' | 'createdAt'> | null | undefined,
  o: { zone?: ZoneOffset; others?: number } = {},
): HeldReadyContent | null {
  const held = row?.details.held;
  if (!row || row.status !== 'held' || held?.offeredAt === undefined) return null;
  if (held.deferredAt !== undefined && held.deferredAt >= held.offeredAt) return null;
  const takenAt = held.takenAt ?? row.createdAt;
  const text = o.zone ? t('held.ready', { date: longDate(takenAt, o.zone) }) : t('held.readyNoDate');
  const n = o.others ?? 0;
  const more = n > 0 ? t(n === 1 ? 'held.readyMore.one' : 'held.readyMore.other', { n }) : null;
  return { text, more, score: t('held.score'), later: t('held.later'), delete: t('held.delete') };
}
