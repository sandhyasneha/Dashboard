"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Step = { subject: string; body_md: string; delay_days: number };
type Group = "registered" | "unpaid" | "renewal";
type Cfg = { enabled: boolean; daily_cap: number; copy_to: string; renewal_enabled: boolean; renewal_start_tax_year: number; steps: Record<Group, Step[]> };
type Camp = { id: string; name: string; status: string; paused_reason?: string | null } | null;
const GROUPS: Group[] = ["registered", "unpaid", "renewal"];
const TITLES: Record<Group, { title: string; who: string }> = {
  registered: { title: "Registered, no return started", who: "Signed up 1 to 60 days ago and has not started a return. Reminded until they start one or unsubscribe." },
  unpaid: { title: "Started a return, not paid", who: "Has a draft return this tax year, started 1 to 60 days ago, and nothing paid. Reminded until they pay or unsubscribe." },
  renewal: { title: "Paid customers: next season's renewal", who: "Paid last tax year and has not filed the new one. A pre-file email in May, then reminders until they file or unsubscribe." },
};
// Matches lib/reminders.ts: when each email goes.
const LABELS: Record<Group, string[]> = {
  registered: ["1. The day after they qualify", "2. Second reminder", "3. Weekly reminder (sent 4 times)", "4. Monthly reminder (until they act or unsubscribe)"],
  unpaid: ["1. The day after they qualify", "2. Second reminder", "3. Weekly reminder (sent 4 times)", "4. Monthly reminder (until they pay or unsubscribe)"],
  renewal: ["1. Pre-file email (sent in May)", "2. Renewal reminder, June to August (every 14 days)", "3. After the 31 August deadline (every 30 days, September to April)"],
};
const GAP: Record<number, string> = { 1: "days after the first", 2: "days apart", 3: "days apart" };
const STATUS_WORDS: Record<string, string> = { draft: "Starting", running: "Running", paused: "PAUSED: open it and press Resume", scheduled: "Scheduled" };

export function ReminderPanel({ initial, campaigns, waiting, lastResult, hold, missing }: {
  initial: Cfg; campaigns: Record<Group, Camp>; waiting: Record<Group, number>; lastResult: string | null; hold: boolean; missing?: boolean;
}) {
  const router = useRouter();
  const [cfg, setCfg] = useState<Cfg>(initial); const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<Group | null>(null); const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const updStep = (g: Group, i: number, patch: Partial<Step>) => setCfg({ ...cfg, steps: { ...cfg.steps, [g]: cfg.steps[g].map((s, k) => (k === i ? { ...s, ...patch } : s)) } });

  async function save(run: boolean) {
    setBusy(true); setMsg(null);
    const res = await fetch("/api/reminders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...cfg, run }) });
    const j = await res.json().catch(() => ({})); setBusy(false);
    if (!res.ok || j.ok === false) { setMsg({ ok: false, text: j.error ?? j.message ?? "Could not save." }); return; }
    setMsg({ ok: true, text: j.message ?? "Saved." }); router.refresh();
  }

  return (
    <section id="reminders" className="panel p-5 mb-6">
      <h2 className="font-semibold mb-1">Automatic reminders</h2>
      <p className="text-sm text-muted mb-4">Every day after the morning sync, new people are added by themselves: anyone who registered but has not started a return, anyone who started one but has not paid, and (from May {cfg.renewal_start_tax_year}) last season&rsquo;s paying customers who have not filed the new tax year. They are reminded until they act or unsubscribe. Unsubscribed, bounced and likely-bot addresses are always skipped.</p>
      {missing && <p className="text-sm bg-amberSoft rounded-md p-3 mb-4">Run <code>supabase/patch-013.sql</code> and <code>patch-020.sql</code> in Supabase before using this.</p>}
      {hold && <p className="text-sm bg-amberSoft rounded-md p-3 mb-4"><strong>Sending is on hold</strong> (Settings). People are still added, but no reminder is emailed until the hold is released.</p>}

      <div className="grid md:grid-cols-3 gap-5 mb-5">
        <div>
          <div className="label">Status</div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cfg.enabled} onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })} /> Add new people every day (keep ticked)</label>
          <label className="flex items-center gap-2 text-sm mt-1"><input type="checkbox" checked={cfg.renewal_enabled} onChange={(e) => setCfg({ ...cfg, renewal_enabled: e.target.checked })} /> Renewals for paid customers, from May {cfg.renewal_start_tax_year}</label>
          <p className="text-xs text-muted mt-1">The reminder campaigns start and run by themselves. If one is paused (by you, or by the bounce brake), it says so here in red.</p>
        </div>
        <div>
          <div className="label" id="rcap">Emails per day, per reminder</div>
          <input aria-labelledby="rcap" type="number" min={1} className="input h-9 !w-32" value={cfg.daily_cap} onChange={(e) => setCfg({ ...cfg, daily_cap: +e.target.value })} />
        </div>
        <div>
          <div className="label" id="rcopy">Send me a copy of every automatic email</div>
          <input aria-labelledby="rcopy" type="email" className="input h-9" placeholder="you@example.com (empty = no copies)" value={cfg.copy_to} onChange={(e) => setCfg({ ...cfg, copy_to: e.target.value })} />
          <p className="text-xs text-muted mt-1">Each copy says who it went to. The daily report also lists everyone emailed.</p>
        </div>
      </div>

      <div className="space-y-3 mb-5">{GROUPS.map((g) => {
        const c = campaigns[g];
        const paused = c?.status === "paused";
        return (
          <div key={g} className={`border rounded-lg ${paused ? "border-brick" : "border-line"}`}>
            <div className="p-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{TITLES[g].title}</div>
                <div className="text-sm text-muted">{TITLES[g].who}</div>
                <div className="text-sm mt-1">{c
                  ? <><Link href={`/campaigns/${c.id}`} className="text-sign font-medium hover:underline">{c.name}</Link> <span className={paused ? "text-brick font-medium" : "text-muted"}>· {STATUS_WORDS[c.status] ?? c.status}{paused && c.paused_reason ? ` (${c.paused_reason})` : ""} · {waiting[g]} in the reminders</span></>
                  : <span className="text-muted">{g === "renewal" ? `Starts by itself on 1 May ${cfg.renewal_start_tax_year}.` : "Created and started by itself at the next daily run."}</span>}</div>
              </div>
              <button className="btn-secondary h-9" onClick={() => setOpen(open === g ? null : g)}>{open === g ? "Hide the emails" : "Edit the emails"}</button>
            </div>
            {open === g && <div className="px-4 pb-4 space-y-4">{cfg.steps[g].map((s, i) => (
              <div key={i} className="border border-line rounded-lg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2"><div className="font-semibold text-sm">{LABELS[g][i]}</div>
                  {g !== "renewal" && i > 0 && <label className="text-sm flex items-center gap-2">{i === 1 ? "Send" : "Every"} <input type="number" min={1} max={90} className="input !w-16 h-8" value={s.delay_days} onChange={(e) => updStep(g, i, { delay_days: +e.target.value })} /> {GAP[i]}</label>}</div>
                <input className="input mb-2" placeholder="Title (the subject line)" value={s.subject} onChange={(e) => updStep(g, i, { subject: e.target.value })} />
                <textarea className="textarea" rows={7} value={s.body_md} onChange={(e) => updStep(g, i, { body_md: e.target.value })} />
              </div>))}
              <p className="text-xs text-muted"><code>{"{{tax_year}}"}</code> becomes the tax year, for example 2026-27 (for renewals, the new season, for example 2027-28). A line with only a link becomes an orange button. Saving updates the emails for everyone already in the reminders.</p>
            </div>}
          </div>);
      })}</div>

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-primary" disabled={busy} onClick={() => save(false)}>{busy ? "Saving…" : "Save settings"}</button>
        <button className="btn-secondary" disabled={busy} onClick={() => save(true)}>Save and add today&rsquo;s people now</button>
        {msg && <span className={`text-sm ${msg.ok ? "text-sign" : "text-brick"}`}>{msg.text}</span>}
      </div>
      {lastResult && <p className="text-xs text-muted mt-3">Last run: {lastResult}</p>}
    </section>
  );
}
