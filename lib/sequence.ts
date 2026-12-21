/**
 * How a campaign moves a person from one email to the next. Pure functions (no database), so they can be tested.
 *
 * A step is sent once, unless repeat_count says otherwise:
 *   repeat_count null or 1 -> sent once
 *   repeat_count n > 1      -> sent n times, delay_days apart (for example the weekly reminder: 4 times, every 7 days)
 *   repeat_count 0          -> sent again every delay_days for as long as the person stays in the campaign
 * delay_days is the gap before each send of that step (the first send counts from the previous step).
 */
export type SeqStep = { position: number; delay_days: number; repeat_count?: number | null };

const times = (s: SeqStep) => (s.repeat_count === 0 ? Infinity : Math.max(1, s.repeat_count ?? 1));

/** Which step to send now. cur = last step sent (0 = none), sends = how many times that step has been sent. Null = nothing left. */
export function pickStep(steps: SeqStep[], cur: number, sends: number): { position: number; sends: number } | null {
  const sorted = [...steps].sort((a, b) => a.position - b.position);
  if (!sorted.length) return null;
  const done = cur > 0 ? Math.max(1, sends) : 0;
  const current = sorted.find((s) => s.position === cur);
  if (current && done < times(current)) return { position: cur, sends: done + 1 };
  const next = sorted.find((s) => s.position > cur);
  return next ? { position: next.position, sends: 1 } : null;
}

/** After sending step `position` for the `sends`-th time: days until the next email, or null when the sequence is finished. */
export function daysUntilNext(steps: SeqStep[], position: number, sends: number): number | null {
  const sorted = [...steps].sort((a, b) => a.position - b.position);
  const current = sorted.find((s) => s.position === position);
  if (current && sends < times(current)) return current.delay_days;
  const next = sorted.find((s) => s.position > position);
  return next ? next.delay_days : null;
}

/**
 * Next season's renewal for paid customers (pre-file in May, then reminders until they file).
 * Step 1, the pre-file email, goes only in May. June to August send step 2 (due by 31 August); September to April send
 * step 3 (past the deadline).
 * After a send: in May the next email waits for 1 June; in June to August every 14 days; from September every 30 days.
 */
export function renewalStep(centralMonthNow: number, cur: number): number {
  if (centralMonthNow === 5) return cur === 0 ? 1 : 2;
  return centralMonthNow >= 6 && centralMonthNow <= 8 ? 2 : 3;
}
export function renewalNextSend(now: Date, centralMonthNow: number, centralYearNow: number): Date {
  if (centralMonthNow === 5) return new Date(Date.UTC(centralYearNow, 5, 1, 15, 0, 0));   // 1 June, 9 or 10 AM Central
  const days = centralMonthNow >= 6 && centralMonthNow <= 8 ? 14 : 30;
  return new Date(now.getTime() + days * 86400000);
}
