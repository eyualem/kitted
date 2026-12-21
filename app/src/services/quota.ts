// Free tier (05 §3.1): 1 fit check a day with one re-check, 5 questions; Pro: 10 and 50. The closed beta
// (specs/free-and-pro.md FP7): 3 fit checks a day, each with its re-check, and 20 questions; no lifetime count.
// Days roll over at 4 am (core dayKey). A re-check stays open 30 min, or until 4 am after the
// first-ever check (ruling 22). Failures never consume anything. The server is the source of
// truth from M4; this is the local mirror the UI reads.

import { dayKey, nextRolloverMs, RUBRIC_DATA } from '@kitted/core';
import type { KittedStore } from '@/data/store';
import type { FitCheckRow, UsageDay } from '@/data/types';
import { t, type StringKey } from '@/i18n/en';
import type { Clock } from './clock';
import { type DisplayTier, type ServerTier } from './server/tier';

const cfg = RUBRIC_DATA.config as Record<string, number>;
export const LIMITS = {
  freeChecks: cfg.freeChecksPerDay ?? 1,
  freeQuestions: cfg.freeQuestionsPerDay ?? 5,
  proChecks: cfg.proChecksPerDay ?? 10,
  proQuestions: cfg.proQuestionsPerDay ?? 50,
  betaChecks: 3,
  betaQuestions: 20,
  /** The founder's own account (the server's tier `founder`): same numbers as firebase limits.ts TIERS.founder. */
  founderChecks: 50,
  founderQuestions: 200,
};

/** Which day the limits follow: a purchase or the server's `pro` is Pro; the server's `beta` is the beta; else free. */
export type PlanTier = DisplayTier;

export function limitsFor(tier: ServerTier): { checks: number; questions: number } {
  if (tier === 'pro') return { checks: LIMITS.proChecks, questions: LIMITS.proQuestions };
  if (tier === 'founder') return { checks: LIMITS.founderChecks, questions: LIMITS.founderQuestions };
  if (tier === 'beta') return { checks: LIMITS.betaChecks, questions: LIMITS.betaQuestions };
  return { checks: LIMITS.freeChecks, questions: LIMITS.freeQuestions };
}
export const RECHECK_WINDOW_MS = 30 * 60_000;

export interface QuotaSnapshot {
  dayKey: string;
  /** The day's rules: `pro` (a purchase or the server's tier), `beta` (the server's tier, FP7) or `free`. */
  tier: PlanTier;
  /** Pro's limits (`tier === 'pro'`): a purchase, or the server's tier `pro` (13-server.md §8, A10). */
  pro: boolean;
  /** Bought Pro (the plan row reads this; the server's tier alone never makes him "Pro"). */
  purchased: boolean;
  checksUsed: number;
  checkLimit: number;
  /** The re-check of today's check is still open. */
  recheckOpen: boolean;
  /** Which check that open re-check belongs to (the newest one still open), for You's Re-check button. */
  recheckId: string | null;
  questionsUsed: number;
  questionLimit: number;
  heldCount: number;
  nextResetMs: number;
}

type WindowCheck = Pick<FitCheckRow, 'createdAt' | 'isFirstCheck'> & { details?: Pick<FitCheckRow['details'], 'tap'> };

/** When a check's included re-check closes. It opens when the score lands: after the one quick tap, that's
 *  his answer, not the photo. */
export function recheckDeadline(check: WindowCheck, clock: Clock): number {
  const start = check.details?.tap?.answeredAt ?? check.createdAt;
  return check.isFirstCheck ? nextRolloverMs(start, clock.offset) : start + RECHECK_WINDOW_MS;
}

export function isRecheckOpen(check: WindowCheck & Pick<FitCheckRow, 'recheckUsed' | 'status' | 'parentId'>, nowMs: number, clock: Clock): boolean {
  if (check.recheckUsed || check.status !== 'scored' || check.parentId) return false;
  return nowMs < recheckDeadline(check, clock);
}

/** The newest of today's checks whose re-check is still open, or null. */
export function openRecheckId(checks: readonly FitCheckRow[], nowMs: number, clock: Clock): string | null {
  let best: FitCheckRow | null = null;
  for (const c of checks) if (isRecheckOpen(c, nowMs, clock) && (!best || c.createdAt > best.createdAt)) best = c;
  return best?.id ?? null;
}

/** The nav subtitle (02 D12), free tier only: the beta has no check line (FP7). */
export function quotaLine(s: QuotaSnapshot): StringKey | null {
  if (s.pro || s.tier === 'beta') return null;
  if (s.heldCount > 0) return 'stylist.quota.held';
  if (s.checksUsed < s.checkLimit) return 'stylist.quota.free';
  return s.recheckOpen ? 'stylist.quota.recheck' : 'stylist.quota.used';
}

/** Questions left today shows in the subtitle at this many or fewer (02 S25), free and Pro. */
export const QUESTIONS_SHOWN_AT = 3;

export const questionsLeft = (s: Pick<QuotaSnapshot, 'questionsUsed' | 'questionLimit'>): number => Math.max(0, s.questionLimit - s.questionsUsed);

/** The Stylist subtitle: a photo waiting to score first (it's his), else the check line (02 D12). Once 3 or fewer
 *  questions are left today (07 §6.2) they're added after the check line, `also`, instead of replacing it: the line
 *  under "Stylist" always says the same kind of thing first (the founder, Dec 21, HCI review: it used to switch
 *  between checks and questions). With no check line (Pro, the beta) the questions stand alone, as before. */
export function stylistSubtitle(s: QuotaSnapshot): { key: StringKey; n?: number; also?: { key: StringKey; n: number } } | null {
  const left = questionsLeft(s);
  const low = left <= QUESTIONS_SHOWN_AT;
  const line = !s.pro && s.heldCount > 0 ? 'stylist.quota.held' : quotaLine(s);
  if (!line) return low ? { key: 'stylist.quota.questions', n: left } : null;
  return low ? { key: line, also: { key: left === 1 ? 'stylist.quota.questionsShortOne' : 'stylist.quota.questionsShort', n: left } } : { key: line };
}

/** The subtitle as one string: "1 free check today · 3 questions left". */
export function subtitleText(sub: NonNullable<ReturnType<typeof stylistSubtitle>>): string {
  const main = t(sub.key, sub.n !== undefined ? { n: sub.n } : undefined);
  return sub.also ? `${main} · ${t(sub.also.key, { n: sub.also.n })}` : main;
}

export interface QuotaDeps {
  store: KittedStore;
  clock: Clock;
  isPro: () => boolean;
  /** The tier the server last answered with (services/server/tier.ts); null before any server answer. */
  serverTier?: () => Promise<ServerTier | null>;
  /** Demo override: `freeChecksUsed=<n>`. */
  checksUsedOverride?: () => number | null;
  /** Asks the server which day this account is on and stores it (services/server GET /v1/tier). Called only when the
   *  local count says no, so a higher limit set on the server reaches a phone that has stopped sending. */
  refreshTier?: () => Promise<unknown>;
}

/** At most one server ask a minute while he's at a limit (each tap on a used-up day would otherwise ask again). */
export const TIER_REFRESH_MS = 60_000;

export function createQuota(deps: QuotaDeps) {
  const { store, clock } = deps;
  const today = () => dayKey(clock.nowMs(), clock.offset);
  const usage = async (key: string): Promise<UsageDay> =>
    (await store.usage.get(key)) ?? { dayKey: key, checks: 0, rechecks: 0, questions: 0, items: 0 };

  async function snapshot(): Promise<QuotaSnapshot> {
    const now = clock.nowMs();
    const key = today();
    const u = await usage(key);
    const purchased = deps.isPro();
    const server = (await deps.serverTier?.().catch(() => null)) ?? null;
    const tier: PlanTier = purchased || server === 'pro' ? 'pro' : server === 'beta' || server === 'founder' ? 'beta' : 'free';
    const pro = tier === 'pro';
    // His own account: the beta's wording and rules, the founder's numbers (purchasing Pro still wins).
    const limits = limitsFor(server === 'founder' && !pro ? 'founder' : tier);
    const checks = await store.fitChecks.all();
    const todays = checks.filter((c) => c.dayKey === key && !c.parentId && c.status === 'scored');
    const override = deps.checksUsedOverride?.() ?? null;
    return {
      dayKey: key,
      tier,
      pro,
      purchased,
      checksUsed: override ?? u.checks,
      checkLimit: limits.checks,
      recheckOpen: todays.some((c) => isRecheckOpen(c, now, clock)),
      recheckId: openRecheckId(todays, now, clock),
      questionsUsed: u.questions,
      questionLimit: limits.questions,
      heldCount: checks.filter((c) => c.status === 'held').length,
      nextResetMs: nextRolloverMs(now, clock.offset),
    };
  }

  const bump = async (field: 'checks' | 'rechecks' | 'questions' | 'items', key: string = today()) => {
    const u = await usage(key);
    await store.usage.put({ ...u, [field]: u[field] + 1 });
  };

  let refreshedAt = -Infinity;
  /** The local count's answer; when it says no, the server is asked once (a minute apart) and the count read again. */
  async function allowed(ok: (s: QuotaSnapshot) => boolean): Promise<boolean> {
    if (ok(await snapshot())) return true;
    const now = clock.nowMs();
    if (!deps.refreshTier || now - refreshedAt < TIER_REFRESH_MS) return false;
    refreshedAt = now;
    await deps.refreshTier().catch(() => null);
    return ok(await snapshot());
  }

  return {
    snapshot,
    canStartCheck: () => allowed((s) => s.checksUsed < s.checkLimit),
    /** `day`: the check's own day key (an answer to the one quick tap after 4 am still counts for its day). */
    consumeCheck: (day?: string) => bump('checks', day),
    consumeRecheck: () => bump('rechecks'),
    /** A question may be sent (07 §6.2): one is counted only when its answer arrives (consumeQuestion). */
    canAskQuestion: () => allowed((s) => s.questionsUsed < s.questionLimit),
    consumeQuestion: () => bump('questions'),
  };
}

export type QuotaService = ReturnType<typeof createQuota>;

/** The line Kit posts when the day's questions are used (07 §6.2; the beta's, FP7). */
export function questionLimitText(s: Pick<QuotaSnapshot, 'tier'>): string {
  if (s.tier === 'beta') return t('ask.limit.beta', { n: LIMITS.betaQuestions });
  return t(s.tier === 'pro' ? 'ask.limit.pro' : 'ask.limit.free');
}
