import { supabaseAdmin } from "./supabase-server";
import { activeTaxYear } from "./dash";
import { taxLabelShort } from "./retention";

export type ReminderGroup = "registered" | "unpaid" | "renewal";
export type ReminderStep = { subject: string; body_md: string; delay_days: number };
export type ReminderConfig = {
  enabled: boolean; daily_cap: number; steps: Record<ReminderGroup, ReminderStep[]>;
  copy_to: string;                 // a copy of every automatic email goes here ("" = no copies)
  renewal_enabled: boolean; renewal_start_tax_year: number;
};

export const GROUPS: { key: ReminderGroup; title: string; who: string }[] = [
  { key: "registered", title: "Registered, no return started", who: "Signed up 1 to 60 days ago and has not started a return. Reminded until they start one or unsubscribe." },
  { key: "unpaid", title: "Started a return, not paid", who: "Has a draft return in the current tax year, started 1 to 60 days ago, and nothing paid. Reminded until they pay or unsubscribe." },
  { key: "renewal", title: "Paid customers: next season's renewal", who: "Paid last tax year and has not filed the new one. A pre-file email in May, then reminders until they file or unsubscribe." },
];

/**
 * When each email goes, by position. Registered and started-not-paid: the day after they qualify, 3 days later,
 * then every 7 days 4 times, then every 30 days until they act (repeat 0 = no end). Renewals follow the calendar instead.
 */
export const SCHEDULE: Record<"registered" | "unpaid", { label: string; repeat: number | null; fixedDelay?: number }[]> = {
  registered: [
    { label: "First reminder (the day after they qualify)", repeat: null, fixedDelay: 0 },
    { label: "Second reminder", repeat: null },
    { label: "Weekly reminder (sent 4 times)", repeat: 4 },
    { label: "Monthly reminder (until they act or unsubscribe)", repeat: 0 },
  ],
  unpaid: [
    { label: "First reminder (the day after they qualify)", repeat: null, fixedDelay: 0 },
    { label: "Second reminder", repeat: null },
    { label: "Weekly reminder (sent 4 times)", repeat: 4 },
    { label: "Monthly reminder (until they pay or unsubscribe)", repeat: 0 },
  ],
};
export const RENEWAL_LABELS = ["Pre-file email (sent in May)", "Renewal reminder, June to August (every 14 days)", "After the 31 August deadline (every 30 days)"];

const LINK = "https://trucktaxpro.com";
/** The emails used until you change them. {{tax_year}} becomes the tax year, for example 2026-27 (2027-28 for renewals). */
export const DEFAULT_REMINDERS: ReminderConfig = {
  enabled: true,
  daily_cap: 50,
  copy_to: "chan2006@gmail.com",
  renewal_enabled: true,
  renewal_start_tax_year: 2027,
  steps: {
    registered: [
      { subject: "Your TruckTaxPro account is ready", delay_days: 0,
        body_md: `Hi there,\n\nThanks for creating your TruckTaxPro account. Filing your Form 2290 takes just a few minutes: add your business and vehicles, pay, and your IRS-stamped Schedule 1 arrives by email.\n\nJust $6.90 per VIN.\n\n[Finish your Form 2290](${LINK})\n\nQuestions? Just reply to this email.` },
      { subject: "Need a hand with your Form 2290?", delay_days: 3,
        body_md: `Hi there,\n\nYou signed up with TruckTaxPro but haven't started your Form 2290 yet. If anything is unclear, just reply to this email and we'll walk you through it.\n\nForm 2290 is due by the end of the month after a truck is first used on the road.\n\n[Start your Form 2290](${LINK})\n\nIf you have already filed, you can ignore this email.` },
      { subject: "Your Form 2290 is a few minutes away", delay_days: 7,
        body_md: `Hi there,\n\nA quick reminder that your TruckTaxPro account is ready whenever you are. Add your vehicles, pay, and your stamped Schedule 1 arrives by email, usually shortly after the IRS accepts it.\n\n[Start your Form 2290](${LINK})\n\nQuestions? Just reply to this email. If you have already filed, you can ignore this email.` },
      { subject: "Still need your Schedule 1?", delay_days: 30,
        body_md: `Hi there,\n\nIf you still need to file Form 2290 for a truck, your TruckTaxPro account is ready. It takes just a few minutes, for $6.90 per VIN.\n\n[File your Form 2290](${LINK})\n\nIf you have already filed, you can ignore this email, or unsubscribe below.` },
    ],
    unpaid: [
      { subject: "Your Form 2290 is saved: finish it to get your Schedule 1", delay_days: 0,
        body_md: `Hi there,\n\nYou started your Form 2290 for the {{tax_year}} tax period, but it has not been submitted yet. Your details are saved, so it only takes a minute to finish.\n\n[Finish your Form 2290](${LINK})\n\nOnce it is submitted, your stamped Schedule 1 arrives by email. Questions? Just reply to this email.` },
      { subject: "Reminder: your Form 2290 is not submitted yet", delay_days: 3,
        body_md: `Hi there,\n\nA quick reminder that your Form 2290 for {{tax_year}} is still waiting to be submitted. Filing late can lead to IRS penalties.\n\n[Finish your Form 2290](${LINK})\n\nQuestions? Just reply to this email.\n\nIf you have already filed somewhere else, you can ignore this email.` },
      { subject: "Your Form 2290 for {{tax_year}} is still waiting", delay_days: 7,
        body_md: `Hi there,\n\nYour Form 2290 for {{tax_year}} is saved but not submitted. Finishing it takes a minute, and your stamped Schedule 1 arrives by email.\n\n[Finish your Form 2290](${LINK})\n\nQuestions? Just reply to this email. If you have already filed somewhere else, you can ignore this email.` },
      { subject: "Your saved Form 2290 has not been submitted", delay_days: 30,
        body_md: `Hi there,\n\nYour Form 2290 for {{tax_year}} is still saved in your TruckTaxPro account and has not been submitted. Late filing can lead to IRS penalties and interest.\n\n[Finish your Form 2290](${LINK})\n\nIf you have already filed somewhere else, you can ignore this email, or unsubscribe below.` },
    ],
    renewal: [
      { subject: "Pre-file your {{tax_year}} Form 2290 now", delay_days: 0,
        body_md: `Hi there,\n\nThanks for filing your Form 2290 with TruckTaxPro last season. The {{tax_year}} tax period starts on 1 July, and you can pre-file now: your return is ready to go, and you get your stamped Schedule 1 as soon as the IRS accepts it in July.\n\nJust $6.90 per VIN.\n\n[Pre-file your Form 2290](${LINK})\n\nQuestions? Just reply to this email.` },
      { subject: "Your {{tax_year}} Form 2290 is due by 31 August", delay_days: 14,
        body_md: `Hi there,\n\nYour Form 2290 for the {{tax_year}} tax period is due by 31 August for trucks on the road in July. Filing late can lead to IRS penalties.\n\nWith TruckTaxPro it takes a few minutes, for $6.90 per VIN, and your stamped Schedule 1 arrives by email.\n\n[File your {{tax_year}} Form 2290](${LINK})\n\nIf you have already filed, you can ignore this email.` },
      { subject: "Your {{tax_year}} Form 2290 has not been filed yet", delay_days: 30,
        body_md: `Hi there,\n\nWe haven't seen your Form 2290 for the {{tax_year}} tax period yet. For trucks on the road in July it was due by 31 August, so filing now helps limit IRS penalties and interest. A truck first used later is due by the end of the month after it was first used.\n\nWith TruckTaxPro it takes a few minutes, for $6.90 per VIN.\n\n[File your {{tax_year}} Form 2290](${LINK})\n\nIf you have already filed, or no longer have a truck on the road, you can ignore this email or unsubscribe below.` },
    ],
  },
};

/** Keeps the saved wording but always the right number of emails for each reminder. Older saved settings (two emails) get the new weekly and monthly emails added. */
function cleanSteps(g: ReminderGroup, raw: unknown): ReminderStep[] {
  const fallback = DEFAULT_REMINDERS.steps[g];
  const saved = Array.isArray(raw) ? raw.filter((s: any) => typeof s?.subject === "string" && typeof s?.body_md === "string" && s.subject.trim() && s.body_md.trim()) : [];
  return fallback.map((f, i) => {
    const s: any = saved[i];
    const delay = g === "renewal" || i === 0 ? f.delay_days : Math.min(90, Math.max(1, Math.floor(Number(s?.delay_days) || f.delay_days)));
    return s ? { subject: s.subject, body_md: s.body_md, delay_days: delay } : { ...f };
  });
}

export function loadReminderConfig(raw: any): ReminderConfig {
  const email = String(raw?.copy_to ?? DEFAULT_REMINDERS.copy_to).trim().toLowerCase();
  return {
    enabled: raw?.enabled !== false,                       // on unless someone switched it off
    daily_cap: Math.min(5000, Math.max(1, Math.floor(Number(raw?.daily_cap) || DEFAULT_REMINDERS.daily_cap))),
    copy_to: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "",
    renewal_enabled: raw?.renewal_enabled !== false,
    renewal_start_tax_year: Math.max(2026, Math.floor(Number(raw?.renewal_start_tax_year) || DEFAULT_REMINDERS.renewal_start_tax_year)),
    steps: { registered: cleanSteps("registered", raw?.steps?.registered), unpaid: cleanSteps("unpaid", raw?.steps?.unpaid), renewal: cleanSteps("renewal", raw?.steps?.renewal) },
  };
}

const fillTY = (s: string, ty: number) => s.replace(/\{\{\s*tax_year\s*\}\}/g, taxLabelShort(ty));
const nameOf = (g: ReminderGroup, ty: number) => (g === "registered" ? "Reminder · Registered, no return started" : g === "unpaid" ? `Reminder · Started, not paid · ${taxLabelShort(ty)}` : `Renewal · Paid customers · ${taxLabelShort(ty)}`);
const KIND: Record<ReminderGroup, string> = { registered: "reminder", unpaid: "reminder", renewal: "renewal" };
const SOURCE: Record<ReminderGroup, string> = { registered: "reminder:registered", unpaid: "reminder:unpaid", renewal: "renewal:annual" };

/** Central-time month and year. */
const central = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "numeric" }).formatToParts(d).map((x) => [x.type, Number(x.value)])) as { year: number; month: number };
/** The renewal season under way: tax year T is worked on from 1 May of T to 30 June of T+1. Null before the first season. */
export function renewalTarget(cfg: ReminderConfig, now = new Date()): number | null {
  const { year, month } = central(now);
  const t = month >= 5 ? year : year - 1;
  return cfg.renewal_enabled && t >= cfg.renewal_start_tax_year ? t : null;
}

/** The open (not ended) campaign for a group. Started-not-paid and renewals have one per tax year. */
export async function openReminderCampaign(g: ReminderGroup, ty: number) {
  let q = supabaseAdmin().from("campaigns").select("id, name, status, daily_cap, paused_reason").eq("kind", KIND[g]).eq("auto_source", SOURCE[g]).neq("status", "completed");
  if (g !== "registered") q = q.eq("target_tax_year", ty);
  const { data } = await q.order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data as { id: string; name: string; status: string; daily_cap: number; paused_reason?: string | null } | null;
}

async function writeSteps(g: ReminderGroup, campaignId: string, steps: ReminderStep[], ty: number) {
  const sb = supabaseAdmin();
  const rows = steps.map((s, i) => ({
    campaign_id: campaignId, position: i + 1, subject: fillTY(s.subject, ty), body_md: fillTY(s.body_md, ty),
    delay_days: i === 0 ? 0 : s.delay_days,
    repeat_count: g === "renewal" ? (i >= 1 ? 0 : null) : SCHEDULE[g][i]?.repeat ?? null,
  }));
  // Replace the steps only when something changed, so the sender never sees an empty campaign mid-update.
  const { data: cur } = await sb.from("campaign_steps").select("position, subject, body_md, delay_days, repeat_count").eq("campaign_id", campaignId).order("position");
  const same = cur && cur.length === rows.length && cur.every((c: any, i) => c.subject === rows[i].subject && c.body_md === rows[i].body_md && c.delay_days === rows[i].delay_days && (c.repeat_count ?? null) === rows[i].repeat_count);
  if (same) return;
  const { error: de } = await sb.from("campaign_steps").delete().eq("campaign_id", campaignId);
  if (de) throw new Error(de.message);
  const { error } = await sb.from("campaign_steps").insert(rows);
  if (error) throw new Error(error.message + " (Did you run supabase/patch-020.sql?)");
}

/** Puts the saved wording and daily limit onto the open campaigns, so an edit applies to everyone still waiting for an email. */
export async function applyConfigToCampaigns(cfg: ReminderConfig) {
  const ty = await activeTaxYear(); const rt = renewalTarget(cfg);
  for (const g of GROUPS) {
    const t = g.key === "renewal" ? rt : ty;
    if (t === null) continue;
    const c = await openReminderCampaign(g.key, t);
    if (!c) continue;
    await writeSteps(g.key, c.id, cfg.steps[g.key], t);
    await supabaseAdmin().from("campaigns").update({ daily_cap: cfg.daily_cap }).eq("id", c.id);
  }
}

/**
 * The daily job, after the morning sync. Makes sure each campaign exists and is running (they start running by themselves:
 * nothing waits as a draft), keeps their emails in step with the saved wording, and adds the people who qualify today.
 * A campaign you paused, or one the bounce brake paused, is left paused and said so. Nothing is emailed while Hold all
 * sending is on.
 */
export async function runReminders(opts: { force?: boolean } = {}) {
  const sb = supabaseAdmin();
  const { data: s, error } = await sb.from("settings").select("reminders").eq("id", 1).maybeSingle();
  if (error) return { ok: false as const, message: "Reminders are not set up yet. Run supabase/patch-013.sql and patch-020.sql in Supabase." };
  const cfg = loadReminderConfig(s?.reminders);
  if (!cfg.enabled && !opts.force) return { ok: true as const, message: "Automatic reminders are switched off." };
  const ty = await activeTaxYear(); const rt = renewalTarget(cfg);
  const parts: string[] = [];
  for (const g of GROUPS) {
    const t = g.key === "renewal" ? rt : ty;
    if (t === null) { parts.push(`${g.title}: starts in May ${cfg.renewal_start_tax_year}`); continue; }
    let c = await openReminderCampaign(g.key, t);
    if (!c) {
      const { data, error: ce } = await sb.from("campaigns").insert({
        name: nameOf(g.key, t), daily_cap: cfg.daily_cap, kind: KIND[g.key], auto_source: SOURCE[g.key],
        target_tax_year: g.key === "registered" ? null : t, status: "running",
      }).select("id, name, status, daily_cap, paused_reason").single();
      if (ce || !data) throw new Error((ce?.message ?? "Could not create the reminder campaign") + " (Did you run supabase/patch-013.sql and patch-020.sql?)");
      c = data;
    } else if (c.status === "draft") {
      await sb.from("campaigns").update({ status: "running" }).eq("id", c.id); c.status = "running";
    }
    await writeSteps(g.key, c.id, cfg.steps[g.key], t);
    const { data: added, error: ee } = g.key === "renewal"
      ? await sb.rpc("enroll_renewal", { p_campaign_id: c.id, p_target: t })
      : await sb.rpc("enroll_reminders", { p_campaign_id: c.id, p_group: g.key, p_tax_year: t });
    if (ee) throw new Error(ee.message + " (Did you run supabase/patch-020.sql?)");
    parts.push(`${g.title}: ${Number(added ?? 0)} added${c.status === "paused" ? ` (PAUSED${c.paused_reason ? ": " + c.paused_reason : ""}. Open it and press Resume)` : ""}`);
  }
  const message = parts.join(" · ");
  await sb.from("settings").update({ reminders_last_result: message, reminders_last_run: new Date().toISOString() }).eq("id", 1);
  return { ok: true as const, message };
}
