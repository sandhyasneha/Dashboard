// The KB: step-by-step guides shown inside the admin. Edit this file to change them.
// Inline `code` uses backticks. No secrets belong here: names of settings only, never values.

export type KbSection = { heading: string; text?: string; steps?: string[]; code?: string; note?: string };
export type KbArticle = { slug: string; group: string; title: string; summary: string; sections: KbSection[] };

export const KB_GROUPS = ["Start here", "Campaigns", "Dashboard and data", "Server and deployment", "Fix it"];

export const KB: KbArticle[] = [
  {
    slug: "overview", group: "Start here", title: "How everything fits together",
    summary: "The moving parts and what feeds what.",
    sections: [
      { heading: "The big picture", text: "This admin only reads copies of your production data. It never writes to the TruckTaxPro database. Everything it knows arrives through one daily sync." },
      { heading: "The parts", steps: [
        "Production (the InterServer server): SQL Server instance `localhost\\SQLEXPRESS` with the databases `TruckTaxPro` (users, filings, revenue) and `TruckTaxEmailCenterDb` (the contacts in `EmailMarketingCustomers`). `TrucktaxproDb` is not used.",
        "The daily sync (on that server, folder `C:\\trucktaxpro-sync`): runs at 6:00 AM server time, reads production and copies it to Supabase. It also adds new registrants to `EmailMarketingCustomers`.",
        "Supabase: the reporting copy (users, filings), the leads, the campaigns and the send history.",
        "This admin app (Vercel, trucktaxpro-filing.com): the dashboard and the campaign tools.",
        "Resend: sends the emails and reports delivered, opened, clicked and bounced back to this app.",
      ] },
      { heading: "Who receives campaign emails", text: "The audience is the contacts in `EmailMarketingCustomers`, loaded into the app as leads by the daily sync. Contacts who registered on trucktaxpro.com are marked as customers and skipped by prospect campaigns." },
      { heading: "How fresh is the data?", text: "The dashboard shows data as of the last sync, written under the page title. A new registration or filing appears the next morning." },
    ],
  },
  {
    slug: "send-in-3-steps", group: "Start here", title: "Send a campaign in 3 steps",
    summary: "The whole routine on one page.",
    sections: [
      { heading: "The routine", steps: [
        "Add leads. Leads, then Import a file for a new list. Your existing contacts arrive by themselves with the daily sync, so you usually skip this.",
        "Create the campaign. Campaigns, then New campaign. Choose who gets it, edit the emails, and use Send test to see each email in your own inbox.",
        "Send now or schedule. On the right, choose Send now, Schedule for later (pick a date and time), or Save as draft, then press the button and confirm. Waiting for approval? Choose Save as draft.",
        "Watch the results on the campaign page: delivered, opened, clicked, bounced. People who file drop out automatically after the next daily sync.",
      ] },
      { heading: "Before the first real send", steps: [
        "Send a test of every email to yourself and check the inbox and spam folder. You can send the whole sequence to up to 5 addresses at once.",
        "Click the unsubscribe link in a test to confirm it works (see the guide on unsubscribes to undo it).",
        "Set a low Emails per day. See Warm up the sending domain.",
      ] },
      { note: "Emails only go out on weekdays between 9 AM and 5 PM Central, whatever time you schedule." , heading: "Remember" },
    ],
  },
  {
    slug: "import-leads", group: "Campaigns", title: "Import leads from a file",
    summary: "Add contacts from an Excel or CSV file.",
    sections: [
      { heading: "Steps", steps: [
        "Leads, then Import a file.",
        "Drag the file onto the box or choose it. .xlsx and .csv both work.",
        "Check the preview. The line Columns found should include the email column.",
        "Type a List name (required), a new one for each file, for example FMCSA leads Nov 2026. Everyone in the file is put in this list.",
        "Click Import these leads. A bar shows progress; files upload 500 rows at a time.",
        "Read the Result panel: new leads, already on file (added to this list too), skipped (suppressed).",
      ] },
      { heading: "Email only the people in one file", steps: [
        "Import the file with its own List name, for example FMCSA leads Nov 2026.",
        "New campaign, section 1: choose that list in Send to. Each choice shows how many people in it are available.",
        "The count next to it is how many of that file can be emailed now. It can be lower than the file: customers, people already in another live campaign or draft, people who unsubscribed or bounced, and (with Skip ticked) people already emailed are left out.",
        "Untick Skip contacts who already received a campaign email only if you deliberately want to email people from the file who were emailed before.",
      ] },
      { heading: "What is kept", text: "The email, phone number, company name, state, number of trucks and DOT number, plus the list name. Recognised email columns: `Email`, `EmailId`, `Email Address`, `Contact Email`, `User Email`. Recognised phone columns: `Phone`, `Phone Number`, `UserPhone`, `Telephone`, `Mobile`, `Cell`. Company: `Company`, `Company Name`, `Legal Name`, `Business Name`, `Carrier Name`. State: `State`. Trucks: `Power units`, `Trucks`, `Units`, `Fleet size`. DOT: `DOT`, `USDOT`, `DOT Number`. Capitals, spaces, dashes and underscores do not matter. Before importing, the page shows which email and phone columns it found, and the button stays grey if there is no email column. Everything else in the file is ignored. Company, state, trucks and DOT need patch-018.sql for addresses already on file." },
      { heading: "Good to know", steps: [
        "Lists are labels, and a contact can be in several. Everyone in the file is put in the list you name, including addresses you already had (for example someone in Past customer who is also in the new file is now in both).",
        "Re-importing is safe. Contacts are matched by email, so they are never duplicated. An address already on file keeps its other lists, status and history; it gains the new list, and missing details (phone, company, state, trucks, DOT) are filled in. Details already on file are never overwritten.",
        "Leads, then the list filter, shows each list and how many contacts it holds.",
        "Skip contacts who already received a campaign email works across all lists, so nobody gets a first email twice.",
        "Addresses that unsubscribed, bounced or complained are skipped.",
        "Your existing customers do not need importing. The daily sync loads them as the list Past customer.",
        "For very large files, import in parts. The file is read in your browser.",
      ] },
    ],
  },
  {
    slug: "create-campaign", group: "Campaigns", title: "Create a campaign",
    summary: "Audience, emails, pace and timing.",
    sections: [
      { heading: "Steps", steps: [
        "Campaigns, then New campaign. Give it a name.",
        "1. Who gets it. In Send to, choose a list (each shows how many are available), or Everyone. Use Only the first to roll out in batches. Keep Skip contacts who already received a campaign email ticked, so nobody gets a first email twice.",
        "2. What you send. Start from a template (2290 filing due date, Prefile 2290 starts now, We accept 2290 for TY2027-28, or Blank). Edit any word, or type a title and press Write with AI. Use Preview this email to see the finished email.",
        "Send yourself a test of each email, or all of them at once.",
        "3. When to send. Save the campaign (send later) is chosen by default: the button says Save campaign, and it is kept as a draft under its name in Campaigns, sending nothing. Or choose Send now or Schedule for later. Set Emails per day.",
        "Press the button at the bottom right. For Send now and Schedule you are asked to confirm the numbers.",
      ] },
      { heading: "The next batch: Copy into a new campaign", steps: [
        "Open the campaign you want to repeat and press Copy into a new campaign (top right).",
        "The builder opens with the same emails, follow-up days, lists and daily limit, Only the first set to the same number, and the name ending in batch 2 (then batch 3, and so on).",
        "Keep Skip contacts who already received a campaign email ticked: the people in earlier batches are left out, so the copy reaches the next contacts on the list.",
        "Check the name, send yourself a test if you changed anything, then Save draft (or start it).",
        "Every campaign stays in the Campaigns list under its name, with its results, so you can refer back to it.",
      ] },
      { heading: "Writing the emails", text: "Imported contacts may have a company name (FMCSA files do), and {{company}} puts it in the email, for example Ace Transport Inc. When a contact has none, it shows your company, so write sentences that read well either way. Emails open with Hi there, because contacts have no first names. A blank line starts a new paragraph, and **bold** works. Links: `[File now](https://trucktaxpro.com)` alone on its own line becomes an orange button; the same inside a sentence becomes underlined words; a web address typed as plain text (https://trucktaxpro.com or www.trucktaxpro.com) becomes a clickable link. See Templates, the AI writer and email design." },
      { heading: "Who leaves a campaign", steps: [
        "Anyone who unsubscribes, bounces or complains, immediately.",
        "Prospect campaigns: a contact who registers on trucktaxpro.com (after the next daily sync).",
        "Renewal campaigns: a customer who pays for a return for the target tax year.",
      ] },
      { heading: "Rules", note: "A contact can be in only one campaign at a time, and only contacts with status new are enrolled. A draft reserves its contacts too: free them with Discard draft or End. See Hold, change or stop a campaign." },
    ],
  },
  {
    slug: "test-email", group: "Campaigns", title: "Send a test email",
    summary: "See exactly what a contact will receive.",
    sections: [
      { heading: "Two places", steps: [
        "While building: type your address in Test address under 2. What you send, then press Send test on any email.",
        "On a saved campaign: scroll to the bottom of the Sequence box, choose the email, type your address and press Send test.",
      ] },
      { heading: "What to check", steps: [
        "It arrives, and in the inbox rather than spam.",
        "It reads well on a phone and the links open trucktaxpro.com.",
        "The unsubscribe link works.",
        "Replying lands in the reply-to mailbox.",
      ] },
      { heading: "Good to know", note: "Tests use sample values for the placeholders and the subject starts with [TEST]. They enroll nobody, are not counted in the campaign numbers, and work any day and hour. Clicking Unsubscribe in a test adds that address to the suppression list." },
    ],
  },
  {
    slug: "schedule-and-rules", group: "Campaigns", title: "Send now, schedule, and the sending rules",
    summary: "When emails really go out.",
    sections: [
      { heading: "Three choices", steps: [
        "Send now: the campaign starts at the next sending opening.",
        "Schedule for later: pick a date and time in your computer's time zone. The page shows the same moment in Central time.",
        "Save as draft: nothing sends until you press Start now or Schedule on the campaign page. Use it to hold a campaign while you wait for approval.",
      ] },
      { heading: "The sending rules", steps: [
        "Emails go out on weekdays between 9 AM and 5 PM Central only. A time outside that starts at the next opening.",
        "The sender runs every 5 minutes. Each run sends up to 50 emails per campaign until that campaign's Emails per day is used, so a day's amount goes out in about the first hour of the window (for example 350 a day: about 35 minutes).",
        "Three limits apply: Emails per day on the campaign, plus the daily and monthly limits in Settings. The daily limit is 700, or 1,000 in May, June and July. The monthly limit is 50,000.",
        "Follow-ups wait the set number of days, then go out at the next opening.",
      ] },
      { heading: "Controls on a campaign page", steps: [
        "Start now, Schedule or Reschedule, Cancel schedule (back to draft).",
        "Pause and Resume. Contacts stay in a paused campaign and carry on when you resume.",
        "End stops the campaign for good. Remaining emails are not sent, and its contacts are released so a new campaign can use them.",
        "Discard draft (drafts only) deletes the draft and releases its contacts. A campaign that has started cannot be discarded, because it keeps its history: use End.",
      ] },
      { heading: "Time zones", note: "Central is 10.5 hours behind Chennai while daylight saving lasts, so 9 AM Central is 7:30 PM in Chennai. After the clocks change on 1 November it is 11.5 hours, so 9 AM Central is 8:30 PM in Chennai." },
    ],
  },
  {
    slug: "hold-change-stop", group: "Campaigns", title: "Hold, change or stop a campaign: which button?",
    summary: "Draft, Pause, End or Discard draft, and what happens to the contacts.",
    sections: [
      { heading: "The short answer", steps: [
        "Waiting for approval, or not ready yet: choose Save as draft and leave it. A draft never sends. Press Start now or Schedule only when you have the go-ahead.",
        "A short stop on a campaign that is sending: press Pause. Resume carries on where it left off.",
        "Wrong audience or wrong wording on a draft that has not started: press Discard draft, then create it again.",
        "Cancel for good a campaign that has started: press End. Emails already sent stay sent.",
        "Everything must stop right now: Settings, then Hold all sending. It stops every campaign, including automatic reminders, until you release it.",
      ] },
      { heading: "Hold all sending (the master switch)", text: "Settings, then Hold all sending. While it is on, no campaign email is sent at all: not general campaigns, not renewals, not automatic reminders. Scheduled campaigns wait. Test emails still work. It was switched on when it was added, to match the hold until Marketing confirms.",
        steps: [
          "It is not a review step: nothing is queued for you to send one by one. Campaigns simply wait.",
          "You can still prepare everything during the hold: build campaigns as drafts, send tests, even press Start now. Nothing goes out until the hold is released.",
          "Release the hold: running campaigns carry on at the next run (within 5 minutes), during weekday sending hours.",
          "Press Hold all sending again at any time to stop everything. Campaigns keep their place and continue when you release it.",
          "Every change is recorded with who made it and when.",
        ] },
      { heading: "What happens to the contacts", text: "When a campaign is created, its contacts are reserved for it and show as in sequence. A contact can be in only one campaign at a time, so a draft reserves its contacts too, and no other campaign can use them.",
        steps: [
          "Pause: the contacts stay reserved. Resume carries on.",
          "Cancel schedule (back to a draft): the contacts stay reserved.",
          "End: remaining emails are not sent, and the contacts are released.",
          "Discard draft: the draft is deleted, and its contacts are released.",
          "Released contacts go back to new, so a new campaign can use them.",
        ], note: "Never released: contacts who unsubscribed, replied, bounced or became customers, and anyone who is still in another live campaign." },
      { heading: "If marketing changes the plan", steps: [
        "The campaign has not started: press Discard draft, create the campaign again with the new audience or wording, send yourself a test, and leave it as a draft until it is approved.",
        "The campaign is already sending: press Pause first, so nothing more goes out while you decide.",
        "To replace it: press End on the old campaign, then create the new one.",
      ], note: "Ending a campaign that has already sent emails releases everyone in it. A new campaign skips the people who already received an email, as long as Skip contacts who already received a campaign email stays ticked (it is ticked by default)." },
      { heading: "Waiting for approval", steps: [
        "Create the campaign and choose Save as draft.",
        "Send yourself tests: open the campaign, choose First email (or All emails), type your own address, press Send test. Show the result to the team.",
        "When it is approved, press Start now or Schedule. For the real customers, start small with Only the first N at 50 a day. See Warm up the sending domain.",
        "If it is not approved, press Discard draft. That frees the contacts.",
      ], note: "A test email goes only to the address you type. It enrolls nobody and does not start anything." },
      { heading: "What each status means", steps: [
        "draft: not sending. Press Start now or Schedule to begin.",
        "scheduled: waiting. It starts by itself at the chosen time, so use Cancel schedule if that is no longer wanted.",
        "running: sending, within weekday hours and the daily limits.",
        "paused: stopped for now. Resume starts it again.",
        "completed: finished, or ended. It cannot be restarted.",
      ], note: "Only running campaigns send." },
    ],
  },
  {
    slug: "sending-limits", group: "Campaigns", title: "How sending works and the limits",
    summary: "The queue, the daily limits and Resend's limits.",
    sections: [
      { heading: "Sending is a queue, not a blast", text: "Pressing Start sending never sends anything by itself. It enrolls the contacts. A worker then runs every 5 minutes on weekdays during the sending hours and sends up to 50 emails per campaign in one Resend batch request, until that campaign's Emails per day is used. The pace is set only by Emails per day: Vercel (Pro plan) could run the worker every minute, and Resend accepts up to 100 emails per request. If a send fails, those emails stay due and are retried on the next run." },
      { heading: "You do not have to check: it tells you", steps: [
        "Every run of the sender records what it did in plain words. The Campaigns page and each campaign page show it at the top, for example Sender ran 2 min ago: Sent 12, or Not sending: Hold all sending is on. Green means fine, red means look.",
        "If a campaign should be sending but is not (for example Resend refuses the emails, or a campaign is waiting while sending is on hold), an email goes to the alert recipients within minutes, with the reason. The same problem is not emailed again for 12 hours, and a short all-clear follows when it sends again.",
        "If the sender itself stops running on a weekday, the daily check notices and emails you.",
        "Bounce brake: before each run the sender checks each campaign's recent emails. If more than 5% of them bounced (judged on 100 or more), or 2 or more were marked as spam, it pauses that campaign by itself and emails you. The reason shows on the campaign page and in the daily report. Other campaigns carry on.",
        "After an automatic pause: check the list, ideally run it through an email-verification service and import the valid addresses as a new list. Pressing Resume starts the count from zero, and the brake pauses it again if the next emails bounce as much.",
        "Every morning at 9:00 AM India time a short daily report arrives: data sync, sending, each campaign\'s sent, delivered and bounced in the last 24 hours, and new registrations and paid returns. If its first line says All good, there is nothing to do.",
        "Settings, Sync alerts, has Send today\'s report now to see it at any time. Recipients are SYNC_ALERT_EMAILS, or ADMIN_EMAILS when that is not set.",
        "Needs `patch-017.sql` in Supabase.",
      ] },
      { heading: "Our limits", steps: [
        "700 emails a day, all campaigns together. In May, June and July the limit is 1,000 a day. Both are in Settings.",
        "50,000 emails a month, which matches the Resend plan. On a paid plan Resend bills extra emails rather than blocking them, but the app stops at the monthly number in Settings.",
        "Each campaign also has its own Emails per day. It can only lower the daily limit, never raise it.",
      ] },
      { heading: "Resend's own limits", steps: [
        "Resend limits API requests per second for the whole account. The default has been between 2 and 10 a second depending on the account, and Settings, then Usage, in Resend shows yours. It does not limit emails per minute.",
        "One batch request carries up to 100 emails and counts as a single request, so the app stays far below the limit.",
        "If Resend answers that the account is rate limited, the app waits and retries, and otherwise tries again on the next run, 5 minutes later.",
        "A send that Resend did not accept is never counted as sent and never uses up the daily limit.",
      ] },
      { heading: "Test emails", text: "Test emails go straight out in one batch request, any day and hour. They are not part of the queue and do not count toward the daily limit." },
    ],
  },
  {
    slug: "tracking", group: "Campaigns", title: "Opens, clicks and tracking",
    summary: "Why the numbers can be zero, and how to turn tracking on.",
    sections: [
      { heading: "What comes from where", steps: [
        "Delivered, bounced and spam complaints come from Resend through the webhook.",
        "Opened and Clicked also come through the webhook, but Resend only records them when tracking is switched on for the sending domain. It is off by default.",
        "Test emails are not counted in the campaign numbers. The Recent test emails table on a campaign page shows what Resend reported for them.",
      ] },
      { heading: "Turn tracking on", steps: [
        "In Resend, open Domains and click your sending domain.",
        "In the Configuration tab, find Enable tracking metrics and click Configure.",
        "Give the tracking subdomain a name, tick Click tracking and Open tracking, and add it.",
        "Add the DNS record Resend shows, wherever the domain's DNS is managed, then press the button to verify.",
      ], note: "Using your own tracking subdomain keeps link and image addresses on your domain instead of a shared one, which is better for deliverability." },
      { heading: "Check that it works", steps: [
        "Send a test of the whole sequence to your own address from any campaign page.",
        "Open one email and click a link in it.",
        "Within about a minute the Recent test emails table shows times under Delivered, Opened and Clicked.",
      ] },
      { heading: "If Delivered stays empty", text: "The webhook is not reaching the app. In Resend, Webhooks, the endpoint must be `https://trucktaxpro-filing.com/api/webhooks/resend`, with all email events ticked and its signing secret saved as `RESEND_WEBHOOK_SECRET` in Vercel. To see whether anything has arrived, run this in the Supabase SQL editor.", code: "select type, count(*), max(received_at) from email_events group by type order by max(received_at) desc;" },
      { heading: "Reading the numbers", note: "Treat opens as a rough guide. Some mail apps block or pre-load images, so opens can be missed or inflated. Clicks are more reliable, and customers who go on to file are the number that matters most." },
    ],
  },
  {
    slug: "your-templates", group: "Campaigns", title: "Your own templates: create, use and keep them inbox-friendly",
    summary: "Save an email sequence once, reuse it for every batch and season.",
    sections: [
      { heading: "What a template is for", text: "A template is a saved email sequence: the first email and its follow-ups, with the days between them. Write and approve the wording once, then start every new campaign from it instead of pasting the emails again. It is only a starting point: picking it fills the builder, and you can still change anything for that one campaign. Editing or deleting a template never changes a campaign that was already made from it." },
      { heading: "Create a template", steps: [
        "Email campaign, then Templates, then Create template.",
        "Give it a name (for example $6.99 per truck, plain) and, if you like, what it is for.",
        "Write the first email: subject and body. Press Add a follow-up for each follow-up, and set the days after the previous email.",
        "Watch the Inbox tips under each email and fix what they point out. Press Preview this email to see it.",
        "Press Save template.",
      ] },
      { heading: "Other ways to make one", steps: [
        "From a campaign you are building: in New campaign, section 2, press Save these emails as a template and type a name.",
        "From a built-in template: Templates, then Copy next to it. You get your own editable version.",
      ] },
      { heading: "Use a template", steps: [
        "Campaigns, then New campaign. In section 2, open Start from a template and pick it under Your templates.",
        "The emails fill in. Check them, send yourself a test, then Save campaign.",
        "For the next batch of the same campaign, Copy into a new campaign on the campaign page is quicker. See Create a campaign.",
      ] },
      { heading: "Change or delete a template", steps: [
        "Templates, then Edit next to it. Change it and press Save template.",
        "Templates, then Delete. Campaigns made from it keep their emails.",
      ] },
      { heading: "Keep it plain to land in the inbox", text: "Every email gets the same plain design and footer (phone, address, Unsubscribe) automatically, so write only plain text. What decides Primary, Promotions or spam is mostly how the email reads:",
        steps: [
          "Write it like a short personal note: \"Hi there,\", two or three short paragraphs, 60 to 150 words.",
          "A plain, honest subject: no price or $ sign, no ALL CAPS, no \"!!\", no hype words such as free or cheapest. Never Re: or Fwd: on a first email: it is misleading, and anti-spam law (CAN-SPAM) forbids it.",
          "One link, typed as a plain web address (https://trucktaxpro.com). An orange button looks more like an ad.",
          "For questions, ask people to email info@trucktaxpro.com. Never write reply to this email: replies to campaign emails are not read.",
          "No images, attachments, emojis or HTML code.",
          "Put the offer in the body in plain words, and make every claim true, for example $6.99 per truck.",
        ], note: "Our tests: the plain note with the subject Quick question about your 2290 landed in Gmail Primary. The same offer with a price in the subject and a button landed in Promotions. Inbox tips under each email check these points while you type. They are advice and never block saving." },
      { heading: "Good to know", text: "Needs `patch-015.sql` in Supabase. The built-in templates are fixed; copy one to change it." },
    ],
  },
  {
    slug: "templates-and-ai", group: "Campaigns", title: "Templates, the AI writer and email design",
    summary: "Starter emails, writing with AI, and how every email looks.",
    sections: [
      { heading: "Templates", steps: [
        "New campaign starts empty. In section 2, open Start from a template to fill it in.",
        "Your templates are listed first, then the built-in ones (2290 filing due date, Prefile 2290 starts now, We accept 2290 for TY2027-28, Blank).",
        "The emails fill in. Change any word, add or remove follow-ups, and change the days between them.",
        "To make and manage your own templates, see Your own templates.",
      ], note: "Check the dates and claims before you send. For example, only use Prefile 2290 starts now once prefiling has really opened." },
      { heading: "Write with AI", steps: [
        "Type a Title in the email. It is also the subject line.",
        "Optional: add Details for the AI, such as a deadline or an offer.",
        "Press Write with AI. The text appears in the body.",
        "Read it, edit it however you like, press Preview this email, then send yourself a test.",
      ], note: "The AI is told to use only basic Form 2290 facts and never to invent prices, dates or turnaround times. You are still responsible for what is sent, so always read it first." },
      { heading: "What the AI needs", text: "A key in Vercel named `ANTHROPIC_API_KEY`, created at console.anthropic.com, with credit on that account. It uses a small, low-cost model, so each draft costs very little. If it shows an error, the message names the reason." },
      { heading: "How every email looks", text: "By default every email is plain: the word TruckTaxPro in big bold navy at the top, your text, and a plain footer with the phone number, tagline, postal address and the Unsubscribe link. There are no images, which makes Gmail less likely to file it under Promotions. A line that is only a link still becomes an orange button. Other looks are available with the setting `NEXT_PUBLIC_EMAIL_STYLE`: `minimal` (no header at all, normal-size text, and a three-line text footer: TruckTaxPro Support and the phone, the postal address, and Stop receiving these updates: unsubscribe; it reads most like a personal email), `plain-link` (the button becomes a plain bold link) and `branded` (the earlier look with the logo header, orange line and dark footer with icons). The last footer line says why the person gets the email, and it depends on the campaign: renewals and reminders say You're receiving this because you've used TruckTaxPro for Form 2290 filing; every other campaign (imported lists such as FMCSA) says You're receiving this because your company is a registered motor carrier that may need to file Form 2290, because those carriers may never have used TruckTaxPro." },
      { heading: "Footer settings (in Vercel)", steps: [
        "`COMPANY_POSTAL_ADDRESS` (optional): the postal address in every email footer, required by law. It defaults to 2516 Frontera Rd, Mcallen, TX 78504; set it only to use a different address.",
        "`NEXT_PUBLIC_EMAIL_STYLE` (optional): `plain` (the default), `minimal`, `plain-link` or `branded`. Change it in Vercel, then redeploy. The preview, test emails and real sends all follow it.",
        "`SOCIAL_X_URL`, `SOCIAL_INSTAGRAM_URL`, `SOCIAL_FACEBOOK_URL`: each icon appears only when its link is set, and only in the branded look.",
        "`COMPANY_PHONE` (optional): defaults to +1-972-810-3393.",
        "`EMAIL_FOOTER_REASON` (optional): the line saying why they receive the email.",
      ] },
      { heading: "Logo and icons", text: "They live in the project folder `public/brand` as `logo.png`, `x.png`, `instagram.png` and `facebook.png`. Replace a file with one of the same name to change it, then push." },
    ],
  },
  {
    slug: "retention", group: "Dashboard and data", title: "Retention: who comes back",
    summary: "Who filed in a month, and whether they have filed again.",
    sections: [
      { heading: "What it shows", text: "Pick a tax year and a month. The list shows the customers who paid for a return then, and whether they have paid again in the following tax year. For example: filed in April 2027 (TY2026-27), and filed again in TY2027-28." },
      { heading: "How to read it", steps: [
        "The four cards: how many filed, how many filed again, how many have not yet, and how many of those are already in a follow-up sequence.",
        "The By month table: click a month to see only the customers who filed in that month. All months counts each customer once.",
        "The customer list: Filed shows the date and whether the customer came from the system or an import. Status shows Filed again with the date, or Not yet with whether they are in a follow-up sequence, unsubscribed or not contacted.",
        "The list has a search box (email, name or phone), a filter (Everyone, Filed again, Not yet) and pages of 50, so it stays quick however many customers there are. The table scrolls and keeps its heading in view. Download CSV always includes everyone in the group.",
      ] },
      { heading: "What you can do", steps: [
        "Download CSV: the customers in the selected group, ready for Excel.",
        "Start renewal campaign: creates a draft for the customers who have not filed again. Review it, test it, then start it.",
        "Import past filers: add customers who filed with you but are not in the system. See below.",
      ] },
      { heading: "Import past filers", steps: [
        "Prepare an Excel or CSV file with an Email column and either a Filed On date or a TY with a First used month. Name, company, phone and registered date can be included too. See Customers: the full list, export and import.",
        "Retention (or Customers), then Import past filers, then Choose file, then Import these filings.",
        "They join the group for the month they filed, and show as Imported. They do not affect revenue.",
      ] },
      { heading: "Which years appear", text: "Retention starts at TY2026-27, the first season on this platform. A group is compared with the following tax year, so TY2026-27 filers are compared with TY2027-28. The numbers fill in as customers file next season." },
      { heading: "How due dates fit", note: "Form 2290 is an annual return. For vehicles already on the road, the next return is usually due for the new tax period that starts on 1 July, so a customer who filed in April may file again in July or August rather than April. Filed again looks at the whole next tax year, so it is accurate either way." },
    ],
  },
  {
    slug: "customers", group: "Dashboard and data", title: "Customers: the full list, export and import",
    summary: "Everyone who registered or filed, with company, tax year and first-used month.",
    sections: [
      { heading: "What it shows", text: "Dashboard, then Customers. One row per customer: everyone who registered on trucktaxpro.com, plus past filers you imported. It updates with every daily sync. Times are Central (CT). The Registered users card on the Overview opens it too." },
      { heading: "The columns", steps: [
        "Customer: name and email. Unsubscribed or bounced addresses are marked.",
        "Company: the business name on their return (when the sync's company step is set up), from an import file, or from your contact list.",
        "Registered: when they signed up, in Central time.",
        "Status, for their latest tax year: Filed & paid, Started, not paid (a draft they never paid for), Registered only (no return yet), or Filed (imported).",
        "TY: the latest tax year they have a return in, for example 2026-27.",
        "First used: the month(s) their trucks were first used on the road in that tax year, taken from the return. A customer with a July return and a new truck in March shows Jul, Mar.",
        "Source: Existing lead (was on your contact list before signing up), New (was not, for example from Facebook or Instagram), Past customer (signed up before the contact list was loaded), Imported (only in an import file).",
      ] },
      { heading: "Find people", text: "Search by name, company, email or phone, and filter by status, source, tax year and first-used month. The list shows 50 per page." },
      { heading: "Bot sign-ups are held back", text: "Bots fill in the sign-up form with a scrambled name (like Hmrr Spbnxjtm) and someone else's email address. Every new sign-up the daily sync brings in is checked: two words, a name that has nothing in common with the email address, and letters in an order real names do not use (learned from 28,000 real owner-operator names). A likely bot is kept out of Customers, reminders, counts and the daily report, and its address is never emailed. Anyone who has started or filed a return is never held back. The Customers page shows them under Held back as likely bots; press Not a bot to move a real person back (they are never held again). The daily report says how many were held back. Needs patch-019.sql. Cloudflare Turnstile on the sign-up page (with the server-side check) stops most bots before they get this far." },
      { heading: "Export", text: "Export CSV downloads everyone matching the current search and filters, ready for Excel. The columns can be imported back." },
      { heading: "Import past filers", steps: [
        "Press Download template, or use an export. Columns: Customer name, Company, Email, Phone, Registered (Central), TY, First used month, Filed on. Only Email is always required.",
        "Each row needs a Filed on date, or a TY with a First used month (for example 2026-27 and Oct). Several months in one cell (Oct, Mar) become one filing each.",
        "Choose file, check the count, then Import these filings. Rows that cannot be used are skipped, with examples of why.",
        "Re-importing the same customer fills in missing details and never wipes saved ones. Imported filings also join the Retention groups.",
      ] },
      { heading: "Due dates to keep in mind", note: "Form 2290's annual renewal is due by 31 August for every vehicle on the road in July. A truck first used in another month is due by the end of the following month (March first use: 30 April). So renewal reminders belong in July and August, whatever month the customer first filed." },
      { heading: "Good to know", text: "Needs `patch-011.sql` in Supabase." },
    ],
  },
  {
    slug: "reminders", group: "Campaigns", title: "Automatic reminders: registered, not paid, and renewals",
    summary: "Always-on reminders until people act or unsubscribe, a yearly renewal for paying customers, and a copy of every email to you.",
    sections: [
      { heading: "Who gets them", steps: [
        "Registered, no return started: signed up 1 to 60 days ago and has not started a return. Reminded until they start one or unsubscribe.",
        "Started a return, not paid: has a draft return in the current tax year, started 1 to 60 days ago, with nothing paid. Reminded until they pay or unsubscribe.",
        "Paid customers (from May 2027): paid in the last tax year and has not filed the new one. Reminded until they file the new tax year or unsubscribe.",
        "Unsubscribed, bounced, complained and likely-bot addresses are never included.",
      ] },
      { heading: "When each email goes", steps: [
        "Registered and started-not-paid: the first email the day after they qualify, the second 3 days later, then a weekly reminder 4 times (every 7 days), then a monthly reminder every 30 days for as long as they have not acted.",
        "Paid customers: a pre-file email in May; from 1 June a renewal reminder every 14 days until 31 August; from September a past-the-deadline reminder every 30 days, until 30 June of the next year.",
        "Only on weekdays, 9 AM to 5 PM Central, within the daily limits, and never while Hold all sending is on.",
      ] },
      { heading: "It runs by itself", steps: [
        "Every day after the morning sync, new people are added. The reminder campaigns are created and started by themselves: nothing waits as a draft.",
        "If a reminder campaign is paused (by you, or by the bounce brake), the Customers panel shows it in red, and the daily run says so. Open it and press Resume.",
        "The monthly renewals on the Retention page are not used while the yearly renewal is switched on, so nobody is emailed twice.",
        "To change the wording: Customers, Automatic reminders, Edit the emails, then Save settings. It applies to everyone already in the reminders.",
      ] },
      { heading: "Your copy of every email", steps: [
        "Every automatic email (reminders and renewals) is also sent to the copy address on the panel (chan2006@gmail.com to start with). The subject starts with [Copy] and says who it went to. Its unsubscribe link is disabled, so clicking it does nothing to the customer.",
        "The copy is a separate email, so the customer's opens and clicks stay accurate.",
        "The daily report also lists every automatic email of the last 24 hours: who, which email, and whether it was delivered, opened, clicked or bounced.",
        "To stop the copies, empty the copy address and press Save settings.",
      ] },
      { heading: "Good to know", text: "Needs `patch-013.sql` and `patch-020.sql` in Supabase. Copies count towards the Resend plan's monthly email allowance." },
    ],
  },
  {
    slug: "monthly-renewals", group: "Campaigns", title: "Monthly renewals (automatic)",
    summary: "A renewal campaign created for you every month.",
    sections: [
      { heading: "What it does", text: "Once a month it takes the customers who filed in this same month last year (for example everyone who filed in April 2027, when it is April 2028), removes anyone who has already filed in the current tax year, and creates a renewal campaign for the rest. It is separate from your general campaigns." },
      { heading: "Set it up", steps: [
        "Dashboard, then Retention, then scroll to Monthly renewals.",
        "Tick Create it every month, and choose the day of the month (1 is the default).",
        "Choose Review first (recommended) or Send automatically.",
        "Edit the two emails. Press Write with AI if you like, then read and change the text.",
        "Press Save settings.",
      ] },
      { heading: "Review first or automatic", steps: [
        "Review first: each month a draft appears under Ready to review on the Retention page. You open it, check it, send yourself a test and press Start now.",
        "Send automatically: nobody has to press anything. Each month the campaign is created and starts sending by itself, within the usual weekday sending hours and daily limits, and the follow-up goes out after the days you set. Customers who file drop out straight away. It only runs while Create it every month is ticked and saved. Use it once you are happy with the emails.",
      ] },
      { heading: "Why it helps", text: "The reminder and the follow-up go out on their own, so support does not have to remember to chase customers who have not filed again. Anyone who files stops receiving them." },
      { heading: "Try it", text: "Press Create this month's renewals now to see exactly what the monthly job would create. Only one is created per month, so a manual run uses up that month's automatic one." },
      { heading: "Placeholders in the emails", text: "`{{last_filed}}` becomes the month they filed, for example April 2027. `{{tax_year}}` becomes the year they should file in, for example 2027-28. `{{month}}` becomes the current month name." },
      { heading: "Good to know", steps: [
        "A daily check runs automatically and only acts once a month, on the day you chose.",
        "If nobody qualifies, nothing is created, and Last run explains why.",
        "Unsubscribed, bounced and complained addresses are never included.",
        "Because this platform started in September 2026, the first month with customers to remind is in 2027.",
        "It needs `patch-008.sql` in Supabase.",
      ] },
    ],
  },
  {
    slug: "warm-up", group: "Campaigns", title: "Warm up the sending domain",
    summary: "How to ramp up without landing in spam.",
    sections: [
      { heading: "Why", text: "A new sending domain has no reputation. Sending a lot at once makes inbox providers treat it as spam, and that is hard to undo." },
      { heading: "The ramp", steps: [
        "Week 1: 50 emails a day.",
        "Week 2: 100 a day.",
        "Week 3: 200 a day.",
        "Week 4: 400 a day.",
        "Week 5 onward: up to 700 a day, only if the earlier weeks were healthy. 700 is the ceiling all year. Only May, June and July allow 1,000, set in Settings.",
      ] },
      { heading: "How to change the pace", steps: [
        "Open the campaign and change Emails per day in the box under the title, then Save limit.",
        "Make sure the daily limit in Settings is at least as high.",
        "Change it once a week, not daily.",
      ] },
      { heading: "Health checks", steps: [
        "In Resend, keep bounces under 2% and complaints under 0.1%. If either goes higher, pause the campaign and tell us.",
        "In Resend, Domains must show Verified. Add a DMARC record at the domain's DNS.",
        "Never send to addresses that bounced or unsubscribed. The app already skips them.",
      ] },
      { heading: "Batches", note: "Use Only the first when creating a campaign to roll out to a part of the audience, then make the next campaign for the rest." },
    ],
  },
  {
    slug: "renewals", group: "Campaigns", title: "Renewal campaigns for returning customers",
    summary: "Email the customers who filed before but have not filed again.",
    sections: [
      { heading: "Steps", steps: [
        "Dashboard, then Retention. Choose the tax year, then click a month (or All months).",
        "The list shows who filed then, and whether they have filed again in the next tax year.",
        "Press Start renewal campaign. It creates a draft for the customers who have not filed again, skipping anyone already in a sequence or unsubscribed.",
        "Open the campaign, send yourself a test, then press Start now or Schedule.",
      ] },
      { heading: "How people drop out", text: "A customer leaves the campaign as soon as they pay for a return in the next tax year. This is checked before every email and at each daily sync." },
      { heading: "Every month, automatically", text: "See Monthly renewals (automatic) to have this created for you each month." },
      { heading: "Good to know", note: "This depends on filing history in production. Customers who filed before this platform existed can be added with Import past filers on the Retention page." },
    ],
  },
  {
    slug: "dashboard-numbers", group: "Dashboard and data", title: "What the dashboard numbers mean",
    summary: "Definitions, so everyone reads them the same way.",
    sections: [
      { heading: "Definitions", steps: [
        "Paid return: a filing that has been paid, meaning its status is Paid, Submitted, Completed or Schedule 1 Ready. A draft or rejected return does not count.",
        "Month of a return: the month it was paid, taken from the filing's last update date.",
        "Revenue: what Stripe actually collected for TruckTaxPro's service fee, after any discount, in the month it was paid (`PortalFeePayment`). It is not the list price and not the IRS tax. The Filings & revenue page also shows list price, discounts given and the coupons used.",
        "Paying customers: people with at least one paid return.",
        "Vehicles: the taxable and suspended vehicles on paid returns, counted from the vehicle list on each return. Credits for sold, destroyed or stolen vehicles are not counted. The count is refreshed every day.",
        "Tax years shown: from TY2026-27, the first season on this platform, up to the next season. The next season appears by itself, so TY2027-28 shows now and TY2028-29 appears on 1 July 2027. Earlier years are not shown because there is no data.",
        "Tax year: TY2026-27 means the tax period 1 July 2026 to 30 June 2027. The year shown is the active period.",
        "Registrations: users by the date they signed up (`UserMaster.CreatedDate`). Deleted users are left out.",
        "Times: shown in Central time and marked CT, whatever time zone you open the dashboard from.",
        "Became customers: contacts from your lists whose email now exists as a registered user.",
      ] },
      { heading: "Freshness", text: "Numbers are as of the last daily sync, shown under the page title. If it says the last sync failed, see the sync guide." },
      { heading: "Comparing years", text: "Charts show the active tax year beside the previous one, month by month, July to June." },
    ],
  },
  {
    slug: "sync-server", group: "Server and deployment", title: "The daily sync on the server",
    summary: "What it does, how to run it, and how to read the result.",
    sections: [
      { heading: "What it does", text: "Reads production on the server and copies users, filings and the contact list to Supabase. It adds new registrants to `EmailMarketingCustomers`. It never writes to the `TruckTaxPro` database." },
      { heading: "Where and when", steps: [
        "Folder `C:\\trucktaxpro-sync` on the server.",
        "Windows Task Scheduler task `TruckTaxPro Sync`, daily at 6:00 AM server time, running as SYSTEM.",
        "The server's own backups run at 2:00 AM, so they never overlap.",
      ] },
      { heading: "Run it or check it by hand", code: String.raw`cd C:\trucktaxpro-sync
node sync.mjs --check        (read-only: proves the connection works)
npm run sync                 (runs a full sync now)
Start-ScheduledTask -TaskName "TruckTaxPro Sync"
Get-ScheduledTaskInfo -TaskName "TruckTaxPro Sync" | Select LastRunTime, LastTaskResult, NextRunTime` },
      { heading: "Reading the task result", steps: [
        "0: it worked.",
        "267009: it is still running. Wait a minute and check again.",
        "2147942402 (0x80070002): Windows could not start the program. The path to node needs quotes. Run the fix below.",
        "1 (shown as 2147942401): the sync started and failed. Run `node sync.mjs` by hand to see the message.",
        "`Failed to connect to localhost\\SQLEXPRESS` or `Port for SQLEXPRESS not found`: the sync is trying TCP/IP. Check that `.env` contains `MSSQL_MODE=local`. Do not turn TCP/IP on instead.",
      ] },
      { heading: "Fix for 0x80070002", code: String.raw`$node = '"' + (Get-Command node).Source + '"'
$a = New-ScheduledTaskAction -Execute $node -Argument "sync.mjs" -WorkingDirectory "C:\trucktaxpro-sync"
Set-ScheduledTask -TaskName "TruckTaxPro Sync" -Action $a` },
      { heading: "Settings in the sync's .env file (names only)", text: "`MSSQL_SERVER` (`localhost\\SQLEXPRESS`), `MSSQL_MODE` (`local`), `MSSQL_USER` (`sync_user`), `MSSQL_PASSWORD`, `MSSQL_PROD_DB`, `MSSQL_EMAILCENTER_DB`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, optionally `VEHICLE_TYPE_IDS` (the vehicle types counted, default `1,2` for taxable and suspended), and optionally `COMPANY_QUERY` (one SELECT returning `FilingId` and `Company`, for the company names on the Customers page; `sync_user` must be allowed to read that column). Never paste the values into chats or tickets. The folder is locked to SYSTEM and Administrators." },
      { heading: "Why it uses local mode", text: "TCP/IP is switched off on this SQL Server. The only network listener (port 49679) is SQL Server's admin-only connection, which refuses normal logins. So the sync reads through shared memory with Windows PowerShell (`sqlquery.ps1`), the same route SSMS uses on the server.", note: "Do not turn on TCP/IP or restart SQL Server for this, and never give `sync_user` sysadmin rights." },
      { heading: "Sync alerts by email", steps: [
        "Every day at 11:30 AM Central (10:30 AM in winter), the app checks the sync's log. If the last run failed, a step failed, a run never finished, or nothing succeeded for 26 hours (the server was off, or the task did not run), it emails the alert recipients.",
        "You get one email a day while it is broken, and one \"working again\" email when it recovers.",
        "Recipients: `SYNC_ALERT_EMAILS` in Vercel (comma-separated), or the `ADMIN_EMAILS` addresses when that is not set.",
        "Settings shows the current state, the last successful sync and who gets alerts. Send a test alert sends a sample, so you can check it arrives and is not in spam.",
        "Needs `patch-012.sql` in Supabase.",
      ] },
      { heading: "What the login can do", text: "`sync_user` can read nine tables in `TruckTaxPro`, and only safe columns of them: never passwords, card details, payment gateway data, bank details, VINs or buyer details. It can also read and add rows in `EmailMarketingCustomers`. Nothing else. The sync keeps only each contact's email and phone." },
    ],
  },
  {
    slug: "deploy-changes", group: "Server and deployment", title: "Deploy a change",
    summary: "From a zip file to the live site.",
    sections: [
      { heading: "Steps", steps: [
        "Extract the zip into the project folder `C:\\Users\\chan2\\DASHBOARD\\trucktaxpro-admin\\trucktaxpro-campaigns` and choose Replace when asked.",
        "If the update includes a new SQL file in the `supabase` folder, run it in the Supabase SQL editor first (copy the whole file, paste, Run).",
        "Push the change with the commands below.",
        "In Vercel, open Deployments and wait until the newest one says Ready. If it says Error, open it and read the message.",
        "Reload the site with Ctrl+F5.",
      ] },
      { heading: "Commands", code: String.raw`git add .
git commit -m "Describe the change"
git push` },
      { heading: "Good to know", steps: [
        "SQL files so far, in order: `patch-002` (audiences and counts), `003` (scheduling), `004` (daily limits), `005` (test email tracking), `006` (paid returns), `007` (payments and revenue), `008` (retention and monthly renewals), `009` (vehicle counts), `010` (End and Discard release contacts), `011` (Customers list and the richer import), `012` (sync alerts), `013` (Hold all sending and automatic reminders), `014` (skip contacts already emailed), `015` (your own templates), `016` (lists as labels: email exactly one imported file), `017` (sender monitoring and the daily report), `018` (bounce brake: automatic pause on high bounces or spam reports; imports keep company, state, trucks and DOT), `019` (bot sign-ups held back automatically), `020` (always-on reminders until people act, the yearly renewal for paid customers, and copies to the owner). Each is safe to run again. Never run `schema.sql`: it is the master copy only.",
        "The sync scripts live on the server in `C:\\trucktaxpro-sync`, not in Vercel. Updating them means copying files there.",
      ] },
    ],
  },
  {
    slug: "environment", group: "Server and deployment", title: "Settings (environment variables)",
    summary: "What each Vercel setting is for. Names only.",
    sections: [
      { heading: "Where", text: "Vercel, then the project, Settings, Environment Variables. After changing one, redeploy. Settings starting with `NEXT_PUBLIC_` are fixed at build time, so they need a redeploy." },
      { heading: "The list", steps: [
        "`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: the Supabase project. The service role key is private.",
        "`RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET`: sending and the delivery-event webhook.",
        "`EMAIL_FROM`, `EMAIL_REPLY_TO`: who the email is from and where replies go.",
        "`NEXT_PUBLIC_APP_URL`: this site's address. Unsubscribe links are built from it.",
        "`ADMIN_EMAILS`: the only addresses allowed to sign in.",
        "`CRON_SECRET`: protects the scheduled jobs (the 5-minute sender, the daily report and the checks). `UNSUBSCRIBE_SECRET`: signs unsubscribe links.",
        "`COMPANY_POSTAL_ADDRESS` (optional): printed in every email footer (required by law). Defaults to 2516 Frontera Rd, Mcallen, TX 78504.",
        "`EMAIL_FOOTER_REASON` (optional): the line explaining why they receive the email.",
        "`ANTHROPIC_API_KEY`: powers Write with AI.",
        "`SOCIAL_X_URL`, `SOCIAL_INSTAGRAM_URL`, `SOCIAL_FACEBOOK_URL`, `COMPANY_PHONE`: the email footer.",
        "`FIRST_TAX_YEAR` (optional): the first tax year the dashboard shows. The default is 2026.",
        "`SYNC_ALERT_EMAILS` (optional): who gets the email when the daily sync fails, comma-separated. Without it, the `ADMIN_EMAILS` addresses get it.",
      ] },
    ],
  },
  {
    slug: "unsubscribes", group: "Campaigns", title: "Unsubscribes, bounces and the suppression list",
    summary: "Who is never emailed, and how to undo it for a test address.",
    sections: [
      { heading: "How it works", steps: [
        "Every email has an unsubscribe link and a one-click header. Using either adds the address to the suppression list.",
        "Bounces and spam complaints reported by Resend are added automatically.",
        "Imports skip suppressed addresses, and the sender never emails them.",
      ] },
      { heading: "Remove a test address", steps: [
        "Supabase, then Table Editor, then `suppressions`. Delete the row for that address.",
        "Run the SQL below to make the contact eligible again.",
      ], code: "update leads set status = 'new', updated_at = now() where email = 'test@example.com';" },
      { heading: "Be careful", note: "Only restore addresses that asked to come back, such as your own tests. Emailing someone who unsubscribed breaks the law (CAN-SPAM) and damages deliverability." },
    ],
  },
  {
    slug: "troubleshooting", group: "Fix it", title: "Troubleshooting",
    summary: "The usual problems and where to look.",
    sections: [
      { heading: "I cannot sign in", steps: [
        "The login page now says why. \"Did not accept the session\": the Supabase URL or anon key in Vercel is from a different project than the admin user. Fix them and redeploy.",
        "\"Not listed in ADMIN_EMAILS\": correct that setting exactly and redeploy.",
        "Wrong password: Supabase, Authentication, Users, reset it.",
        "Try a private window to rule out an old cookie.",
      ] },
      { heading: "A campaign is running but nothing is sending", steps: [
        "Is it a weekday between 9 AM and 5 PM Central? Outside that nothing goes out.",
        "Is the status running? Scheduled, paused and draft campaigns do not send.",
        "Does the campaign show contacts still active?",
        "Look at the Sender line at the top of the Campaigns page: it says what the last run did, and why it did not send. You also get an alert email with the reason.",
        "Fixed on 2 Nov 2026: the scheduled jobs used to reuse old database answers (a Next.js caching default), so the sender could keep seeing No campaign is running after a campaign started. Every database read now asks for a fresh answer.",
        "Run the sender by hand (below): its answer names the reason it is not sending.",
        "Check the three limits: Emails per day on the campaign, and the daily and monthly limits in Settings.",
        "Send yourself a test. If it fails, the message names the Resend problem (domain not verified, bad key).",
        "Run the sender by hand and read its answer with the command below.",
      ], code: String.raw`curl.exe -H "Authorization: Bearer <CRON_SECRET>" https://trucktaxpro-filing.com/api/cron/dispatch`, note: "The answer is {\"sent\":{...}} when emails went out, or {\"skipped\":\"weekend\"} or {\"skipped\":\"cap reached\"} with the reason." },
      { heading: "A new campaign enrolls fewer contacts than I expected", steps: [
        "Contacts already in a draft, or in a running or paused campaign, are reserved and skipped. Open Campaigns and look for old drafts.",
        "Press Discard draft on a draft you no longer want, or End on a campaign you no longer need. Both release their contacts.",
        "Unsubscribed, bounced, complained, replied and customer contacts are never enrolled in a prospect campaign.",
        "Check the lists you picked, and the Only the first N box.",
      ] },
      { heading: "Everything must stop right now", steps: [
        "Settings, then Hold all sending. From the next run (within 5 minutes) no campaign email goes out, including automatic reminders, and scheduled campaigns wait. Test emails still work.",
        "Campaigns keep their place: when you press Release the hold, they carry on where they stopped.",
        "To stop one campaign only, open it and press Pause. See Hold, change or stop a campaign.",
      ] },
      { heading: "Delivered, opened and clicked stay at zero", steps: [
        "In Resend, Webhooks, the endpoint must be `https://trucktaxpro-filing.com/api/webhooks/resend` with all email events ticked.",
        "Its signing secret must match `RESEND_WEBHOOK_SECRET` in Vercel.",
        "Resend shows recent deliveries to that endpoint. Failures show the reason.",
        "Opened and Clicked also need tracking switched on for the domain in Resend. See Opens, clicks and tracking.",
        "Test emails are not counted here. Look at the Recent test emails table on the campaign page.",
      ] },
      { heading: "The dashboard says waiting for the first sync, or last sync failed", text: "You also get a sync alert email about it. See The daily sync on the server. Run `node sync.mjs --check` by hand and read the message. If it says Failed to connect, check that the sync's `.env` contains `MSSQL_MODE=local`." },
      { heading: "Write with AI shows an error", text: "The message names the reason. Usually `ANTHROPIC_API_KEY` is missing in Vercel, or the Anthropic account has no credit." },
      { heading: "Emails land in spam", text: "Follow Warm up the sending domain, confirm the domain is Verified in Resend, add a DMARC record, and keep the daily number low until the results are clean." },
      { heading: "Filings or Retention look empty", text: "Production only holds filings since the new platform went live. Older history is not in the database the sync reads, so these pages fill up as new filings arrive." },
    ],
  },
];

export const kbBySlug = (slug: string) => KB.find((a) => a.slug === slug);
