/**
 * Help answers, written once. The in-app Help pages (participants and researchers) and the public pages at
 * /help/participants and /help/researchers all read from here, so they never disagree.
 *
 * Links are written [like this](/path). Dashboard links ask a signed-out visitor to sign in first.
 * When the product changes, change the answer here.
 */
export type HelpItem = { q: string; a: string };
export type HelpGroup = { title: string; items: HelpItem[] };

const P = "/dashboard/participant";
const R = "/dashboard/researcher";

export const PARTICIPANT_HELP: HelpGroup[] = [
  {
    title: "Getting paid",
    items: [
      {
        q: "When do I get paid for a study?",
        a: `When you finish, the researcher checks your work. Once they approve it, the money is in your balance (if they don't decide within 7 days, it's approved automatically). Every Friday at 8 pm UTC we send your whole approved balance, from $5, to the bank account in [Money](${P}/earnings). You don't need to ask.`,
      },
      {
        q: "Why US dollars, and what rate do I get?",
        a: "Researchers abroad pay for studies in US dollars. Your balance is converted to naira when the weekly payout goes out, at that day's rate from our payout partner, Flutterwave. joinStudy charges you no fee.",
      },
      {
        q: "When does my payout arrive?",
        a: "Payouts go out together once a week, on Friday at 8 pm UTC (9 pm in Lagos). Everything approved by then goes that Friday; it usually lands in your bank within minutes of being sent. Payouts are open in Nigeria first; elsewhere your balance waits safely until your country is added.",
      },
      {
        q: "My payout didn't arrive",
        a: `Payouts go out on Friday evenings and most arrive within minutes. Open it in [Money](${P}/earnings) to see where it is. If your bank turns it down, it says why and the money comes back to your balance for the next Friday. Still missing after a day? Contact us with its reference (it starts JS-PO-).`,
      },
    ],
  },
  {
    title: "Studies",
    items: [
      {
        q: "Why don't I see many studies?",
        a: `You only see studies that fit you: your country, age and the answers in [About you](${P}/profile). Finish it so more studies can match. We email you when a new one fits, at most once a day.`,
      },
      {
        q: "My time ran out. What now?",
        a: "Your place was held for a set time so the study couldn't overfill. When the time ran out, the place opened for someone else. It isn't counted against you. If you had finished, type the study's finish code: it still counts if a place is free.",
      },
      {
        q: "A study wasn't approved",
        a: `The reason is in [My studies](${P}/my-studies). If you think it's wrong, you can ask the researcher about it within 14 days. If they don't answer within 7 days, you can ask joinStudy to look.`,
      },
    ],
  },
  {
    title: "Verification and safety",
    items: [
      {
        q: "Why do I need to verify?",
        a: "Researchers pay for answers from real people, each taking part once. You verify once, before your first study: in Nigeria by typing your NIN, which is checked with NIMC in seconds (a quick selfie only if something doesn't match); elsewhere with an ID and a selfie. Then you never do it again.",
      },
      {
        q: "What happens to my NIN, ID and selfie?",
        a: "Our verification partner, Didit, checks them: that it is really you and that you don't already have an account. joinStudy keeps only the result and the last 2 digits of the number, never your NIN, the photo, your face data or your NIMC record.",
      },
      {
        q: "Is joinStudy the same as joinstudy.net?",
        a: "No. joinStudy's only website is joinstudy.io, run by Joinstudy Inc. in Canada. We aren't connected to joinstudy.net or any other site with a similar name. If someone contacts you about \"joinStudy\" from another address, it isn't us.",
      },
      {
        q: "A study asked for money or my bank PIN",
        a: "Stop, and don't send anything. joinStudy and real studies never ask for a PIN, password, BVN or OTP, never ask you to pay, and never move you to WhatsApp or another site to finish. Report the study from its page. If you already shared bank details, call your bank now.",
      },
    ],
  },
  {
    title: "My account",
    items: [
      {
        q: "Change my name",
        a: "Your name is checked against your ID and your payout account, so it can't be changed in Settings. If it's spelled wrong or has changed, write to us (choose My account) with the correct spelling. We check it against your ID and update it within 1 working day.",
      },
      { q: "Get a copy of my data", a: `Go to [Settings, then Your data](${P}/settings/data), and choose Download a copy.` },
      {
        q: "Close my account",
        a: `Go to [Settings, then Your data](${P}/settings/data), and choose Close my account. Wait for Friday's payout first: closing gives up what's left in your balance. Your profile, messages and payout details are deleted.`,
      },
    ],
  },
];

export const RESEARCHER_HELP: HelpGroup[] = [
  {
    title: "Studies",
    items: [
      {
        q: "How do I create and publish a study?",
        a: `Click [New study](${R}/new), choose a method and fill in the four steps: basics, who you need, setup and pay. Check everything once, then pay. A paid study waits as a draft until you click Publish now, unless you chose to publish it as soon as the payment arrives.`,
      },
      { q: "Who sees my study?", a: "Only participants who fit your audience (country, age and the profile filters you choose) and who answer your screening questions the right way. Each person can take a study once." },
      {
        q: "How are participants verified?",
        a: "Every participant is verified once, before their first study. In Nigeria their NIN is checked with NIMC, with a live selfie only if something doesn't match. Elsewhere they show an ID and take a live selfie. One person, one account.",
      },
      {
        q: "How do I close a study early or add places?",
        a: "Open the study from Studies and use Close early or Add places. Closing early stops new people joining; people already taking part get 2 hours to finish and are paid for approved work. Unused money comes back to you.",
      },
    ],
  },
  {
    title: "Payments",
    items: [
      { q: "How do I pay?", a: "By card on Flutterwave's secure page, or by invoice and bank transfer for universities and companies. You pay participant pay plus our fee before a study goes live." },
      {
        q: "What is the fee, and is there an academic rate?",
        a: "The fee is a percentage of participant pay, shown on the pricing page and at checkout. Verified universities, research institutes, non-profits and government teams pay the lower academic rate.",
      },
      {
        q: "How do refunds and unused money work?",
        a: `Cancel a paid study before publishing it and everything comes back. When a study closes, unused participant pay comes back too. Card payments go back to the card; invoice payments and credit come back as joinStudy credit. Receipts and invoices are in [Payments](${R}/wallet).`,
      },
    ],
  },
  {
    title: "Reviewing work",
    items: [
      {
        q: "How do I approve or decline work?",
        a: `Open [To review](${R}/survey-actions). Approve good work; decline only with a clear reason (failed attention checks, no real effort, a wrong finish code). Work you don't decide on within 7 days is approved and paid automatically.`,
      },
    ],
  },
  {
    title: "Organisation verification",
    items: [
      {
        q: "How does organisation verification work?",
        a: "If your university email belongs to the university you named, you're verified at once. Otherwise, from [Verify your institution](/setup/verify), confirm a work email with a 6-digit code, or share a staff or student page that shows you, and our team checks within 1 working day. Students verify too, naming a supervisor at the same university; we let the supervisor know. Verified organisations pay the academic fee, and participants see the Verified badge with your university's official name.",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        q: "Is joinStudy the same as joinstudy.net?",
        a: "No. joinStudy's only website is joinstudy.io, run by Joinstudy Inc., Ottawa, Canada. We aren't connected to joinstudy.net or any other site with a similar name, and we don't offer services through them.",
      },
      { q: "How do I add my team?", a: `Open [Team](${R}/workspace-team) and invite people by email with a role: admin, researcher or viewer. They join your workspace and see its studies.` },
      {
        q: "How do I close (delete) my account?",
        a: `Go to [Settings](${R}/settings), then Close your account. First close any live study (people already taking part get 2 hours to finish, and their work is reviewed and paid) and cancel any paid study you haven't published, for a refund. Closing then deletes your name, email and unpaid drafts, and nothing of yours stays live. Statements of finished studies are kept for 7 years for finance law, without your name.`,
      },
    ],
  },
  {
    title: "AI evaluation",
    items: [
      {
        q: "Can I run AI data and evaluation work?",
        a: "Yes, as a managed service: our team sets up and runs each project with you. Start from the [AI evaluation pilot](/ai-pilot) page and we reply within 1 working day.",
      },
    ],
  },
];

/** The answer without link markup: for search, and for search engines' FAQ data. */
export const plainText = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
