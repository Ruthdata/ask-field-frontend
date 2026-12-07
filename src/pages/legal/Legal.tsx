import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { PublicPage } from "@components/marketing/PublicPage";
import { SUPPORT_EMAIL } from "@/lib/site";

/**
 * The Terms (researchers and participants) and the Privacy Policy.
 * Both describe how joinStudy actually works today (Flutterwave payments and weekly payouts, Didit checks,
 * what we keep). If the product changes, change these pages and the "Last updated" date with it.
 */
const UPDATED = "7 December 2026";
const Mail = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;

type Section = { id: string; title: string; body: ReactNode };

function LegalDoc({ label, title, lede, sections }: { label: string; title: string; lede: ReactNode; sections: Section[] }) {
  // Links like /terms#participants (from the sign-up forms) open at that section.
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  return (
    <PublicPage label={label} title={title} lede={lede}>
      <div className="legal">
        <p className="updated">Last updated: {UPDATED}</p>
        <nav aria-label="On this page" className="toc">
          <b>On this page</b>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>
              <span className="num">{i + 1}.</span> {s.title}
            </h2>
            {s.body}
          </section>
        ))}
      </div>
    </PublicPage>
  );
}

/* ------------------------------------------------------------------ Terms ------------------------------------------------------------------ */

const TERMS: Section[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          joinStudy (joinstudy.io) is run by <b>Joinstudy Inc.</b>, a corporation registered in Canada, with its office in Ottawa, Ontario ("joinStudy", "we", "us").
          These terms are the agreement between you and us when you use joinStudy, as a researcher, as a participant, or both.
        </p>
        <p>
          Section 3 applies to <a href="#participants">participants</a> and section 4 to <a href="#researchers">researchers</a>. Everything else applies to everyone.
          Our <Link to="/privacy">Privacy Policy</Link> explains how we handle personal information.
        </p>
        <p>
          By creating an account or using joinStudy, you agree to these terms. If we make an important change, we'll tell you by email or in the app before it applies.
          If you keep using joinStudy after that, the new terms apply. If you don't agree, you can close your account at any time.
        </p>
      </>
    ),
  },
  {
    id: "accounts",
    title: "Your account",
    body: (
      <ul>
        <li>You must be 18 or older.</li>
        <li>Give accurate details and keep them up to date. Use your real name: it's checked against your ID and your payout account.</li>
        <li>One person, one account. Don't create, share, buy, sell or use anyone else's account.</li>
        <li>Keep your password safe. You're responsible for what happens on your account. Tell us straight away at <Mail /> if you think someone else has used it.</li>
        <li>We may pause or close an account that breaks these terms or puts other people at risk. Section 9 explains how.</li>
      </ul>
    ),
  },
  {
    id: "participants",
    title: "Participant terms",
    body: (
      <>
        <h3>Who can take part</h3>
        <p>
          You must be 18 or older and live in a country where joinStudy is open to participants. Each study also has its own requirements, such as age, location or language,
          based on the profile you give us. Your answers must be true. You can only have one participant account.
        </p>
        <h3>Verifying you, once</h3>
        <p>
          Before your first study we confirm you're a real person with one account. In Nigeria you type your National Identification Number (NIN). It's checked with the National
          Identity Management Commission (NIMC) through our verification partner, Didit. If something doesn't match, we also ask for a quick selfie on Didit. Outside Nigeria, you
          show an ID document and take a selfie on Didit. We keep only the result and the details listed in our <Link to="/privacy#identity">Privacy Policy</Link>. If your ID is
          already on another joinStudy account, you can't take studies on this one.
        </p>
        <h3>Taking part honestly</h3>
        <ul>
          <li>Answer yourself, in good faith, and read the instructions. Don't use bots, scripts, or AI tools to answer for you, unless a study asks you to.</li>
          <li>Take each study once. Don't share study links, questions, finish codes or tasks with anyone.</li>
          <li>Studies may include attention checks. Failing them, or rushing without reading, can be a fair reason not to approve your work.</li>
          <li>
            Never give anyone your bank PIN, password, BVN, OTP or card details, and never pay anyone to take part. A real study never asks for these.
            Report any study that does from its page.
          </li>
        </ul>
        <h3>Approval and pay</h3>
        <ul>
          <li>
            Each study shows its pay in US dollars before you start. When you finish, the researcher reviews your work. If they don't decide within 7 days, it's approved automatically.
          </li>
          <li>
            A researcher can decline work only with a reason, which we show you. If you think a decision is wrong, you can ask about it from the study. joinStudy may look at it and
            change the decision.
          </li>
          <li>
            Approved earnings are paid out automatically once a week, on Friday at 20:00 UTC. They go to the payout account you add, once your approved balance reaches the minimum shown
            in the app. The payout is converted to your local currency at our payment partner Flutterwave's rate on that day. joinStudy doesn't charge you a fee for payouts.
          </li>
          <li>
            The payout account must be in your own name. After you change it, payouts pause for 48 hours to protect you. If a bank turns a payout down, the money goes back to your
            balance and goes out again in a later payout.
          </li>
          <li>
            Payouts open country by country. Nigeria is open first. If payouts aren't open in your country yet, your balance stays safe until they are.
          </li>
        </ul>
        <h3>What taking part isn't</h3>
        <p>
          Taking part in studies doesn't make you an employee, worker or agent of joinStudy or of any researcher, and there's no guaranteed number of studies.
          You're responsible for any tax due on what you earn.
        </p>
        <h3>Fraud</h3>
        <p>
          If we find a duplicate account, fake details, someone else's ID or account, or answers made up by a bot, we can close the accounts involved. We can also hold back or cancel
          earnings from that activity, and tell the researchers whose studies were affected.
        </p>
        <h3>Closing your account</h3>
        <p>
          You can close your account in Settings. Wait for the next weekly payout first: anything left in your balance when you close is given up, and we warn you before you confirm.
        </p>
      </>
    ),
  },
  {
    id: "researchers",
    title: "Researcher terms",
    body: (
      <>
        <h3>Who can use joinStudy to run studies</h3>
        <p>
          Researchers from any country or organisation can run studies. If you use joinStudy for an organisation, you confirm you're allowed to accept these terms on its behalf.
          In that case "you" includes that organisation.
        </p>
        <h3>Your study is your responsibility</h3>
        <ul>
          <li>
            Get any ethics, institutional or legal approvals your study needs before you publish it, and follow them. You confirm this when you pay.
          </li>
          <li>
            Describe the study honestly: what participants will do, how long it takes, and what they'll be paid. Get participants' informed consent, using your own consent text or ours.
          </li>
          <li>Pay fairly. A study can't go live below the minimum hourly pay shown when you plan it.</li>
          <li>
            Collect only what your research needs. Don't ask participants for their name, phone number, email, social media, address, bank details or ID, or to contact you off joinStudy,
            unless your approved study truly needs it and says so up front.
          </li>
          <li>Never ask participants to pay, invest, buy anything, or share a PIN, password, BVN or OTP.</li>
          <li>
            You're responsible for the data you collect in your own survey or study tools. Handle it lawfully and securely, and don't try to identify participants from it.
          </li>
        </ul>
        <h3>Paying for studies</h3>
        <ul>
          <li>
            You pay for a study in full before it goes live: participant pay plus our fee, as shown on the pricing page and at checkout. Pay by card, through our payment partner
            Flutterwave, or by invoice. Prices are in US dollars unless checkout shows otherwise. You're responsible for any taxes that apply to your purchase where you are.
          </li>
          <li>We hold the money for the study and use it to pay participants as you approve their work.</li>
          <li>
            A paid study waits as a draft until you click "Publish now", unless you chose to publish it automatically when the payment arrives.
          </li>
        </ul>
        <h3>Reviewing work</h3>
        <p>
          Review submissions promptly. Work you haven't decided on within 7 days is approved and paid automatically. Decline only for a clear reason, such as failed attention checks,
          no real effort, or a wrong finish code, and say why. If a participant asks about a decision, we may review it. If we find the work was done as the study asked, we approve it
          and charge the study as usual.
        </p>
        <h3>Refunds and unused money</h3>
        <ul>
          <li>
            If you cancel a paid study before publishing it, you get everything back. Card payments are refunded to the card, and invoice payments and credit come back as joinStudy credit.
          </li>
          <li>When a study closes early, or places go unfilled, the unused participant pay is returned to you in the same way.</li>
          <li>Referral credit expires 12 months after it's given and can't be exchanged for cash.</li>
        </ul>
        <h3>What you see about participants</h3>
        <p>
          You see a study-specific code for each participant, the status of their work, and what they give you in your study. You don't see their name, email, phone number, ID,
          selfie or payout details.
        </p>
      </>
    ),
  },
  {
    id: "ai",
    title: "AI data and evaluation work",
    body: (
      <p>
        AI data and evaluation projects are run by our team as a managed service. They're agreed in writing for each project. Where that agreement differs from these terms, the
        agreement applies.
      </p>
    ),
  },
  {
    id: "rules",
    title: "Rules for everyone",
    body: (
      <ul>
        <li>Don't break the law, harass anyone, or use joinStudy to deceive, scam or exploit people.</li>
        <li>Don't upload harmful code, overload or probe our systems, scrape the site, or get around our checks and limits.</li>
        <li>Don't use joinStudy to recruit people for anything other than genuine research, testing or evaluation.</li>
        <li>Messages on joinStudy are for the study. Don't use them to swap contact details or move people off the platform.</li>
      </ul>
    ),
  },
  {
    id: "service",
    title: "Our service and our partners",
    body: (
      <>
        <p>
          We work to keep joinStudy running well, but it may sometimes be unavailable, and we may change or stop features. We'll give notice of changes that significantly affect you.
        </p>
        <p>
          Some parts of joinStudy are provided by partners on their own terms. Payments and payouts are handled by Flutterwave, and identity checks by Didit. Your bank or card
          issuer may also charge its own fees.
        </p>
        <p>
          The joinStudy name, logo and site belong to Joinstudy Inc. What you put into joinStudy stays yours. You let us use it only to run joinStudy for you and to keep it safe.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Responsibility and liability",
    body: (
      <>
        <p>
          Researchers, not joinStudy, are responsible for their studies and what they do with the data they collect. We verify participants and act on reports about studies to reduce harm and
          fraud, but we can't guarantee every study or every response.
        </p>
        <p>
          As far as the law allows, joinStudy is provided "as is". We aren't liable for indirect or consequential losses, such as lost profits or lost data. Our total liability to you
          for any claim is limited to the greater of the amount you paid us, or we paid you, in the 12 months before the claim, and CAD 100.
          Nothing in these terms limits rights you have under consumer law that can't be limited, or liability that can't be excluded by law.
        </p>
        <p>
          If you're a researcher, you'll cover joinStudy's reasonable losses from claims caused by your study, or by your breaking these terms or the law.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Pausing or closing accounts",
    body: (
      <p>
        You can stop using joinStudy and close your account at any time. We can pause or close an account if it breaks these terms, if the law requires it, or if it puts participants,
        researchers or joinStudy at risk. Where we can, we tell you why and give you a chance to respond. Money owed for work done or studies paid for is settled as described above,
        except where it comes from fraud.
      </p>
    ),
  },
  {
    id: "law",
    title: "Law and disputes",
    body: (
      <p>
        These terms are governed by the laws of the Province of Ontario and the federal laws of Canada that apply there. Disputes go to the courts of Ontario, sitting in Ottawa.
        This doesn't take away any right you have to bring a claim where you live under local consumer law. Please contact us first at <Mail />: most problems are quickest to fix that way.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Joinstudy Inc., Ottawa, Ontario, Canada · <Mail />
      </p>
    ),
  },
];

export function Terms() {
  return (
    <LegalDoc
      label="Terms"
      title="Terms of Service"
      lede="The rules for using joinStudy, in plain words: for participants who take studies, and for researchers who run them."
      sections={TERMS}
    />
  );
}

/* ----------------------------------------------------------------- Privacy ----------------------------------------------------------------- */

const PRIVACY: Section[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        joinStudy is run by <b>Joinstudy Inc.</b>, Ottawa, Ontario, Canada. We're responsible for the personal information described here. Questions or requests: <Mail />.
        We keep only what we need to run joinStudy, and we leave sensitive checks to specialist partners rather than holding the data ourselves.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <h3>Everyone</h3>
        <ul>
          <li>Your name, email address and password (stored scrambled), or your Google account details if you sign in with Google.</li>
          <li>Messages you send through joinStudy and anything you send our support team.</li>
          <li>Technical details such as your IP address, browser and sign-in times, used for security and to stop abuse.</li>
          <li>How you found joinStudy: the campaign link or website that brought you here (the site's name only, not the page), the first page you opened, and, if you tell us, how you heard about us.</li>
          <li>How you use joinStudy, as described in <a href="#analytics">Product analytics</a>.</li>
        </ul>
        <h3>Participants</h3>
        <ul>
          <li>Your country and when you agreed to these terms.</li>
          <li>
            Profile answers used to match you to studies, such as birth year and month, gender, region, languages, education, work and devices. You choose what to fill in.
          </li>
          <li>Your studies: which you took, when, the finish code, and the researcher's decision.</li>
          <li>The result of your identity check (see <a href="#identity">section 3</a>) and your payout details (see <a href="#money">section 4</a>).</li>
          <li>If you connect LinkedIn: only LinkedIn's account number for you and whether the name matches. Not your profile.</li>
        </ul>
        <h3>Researchers</h3>
        <ul>
          <li>Your organisation, role and country, your work email if you confirm it, and your team members.</li>
          <li>Your studies, payments, invoices and receipts.</li>
        </ul>
      </>
    ),
  },
  {
    id: "identity",
    title: "Identity checks",
    body: (
      <>
        <p>
          To make sure each participant is one real person, we verify participants once, before their first study, with our verification partner Didit:
        </p>
        <ul>
          <li>
            <b>Nigeria:</b> you type your NIN. Didit checks it, with the name on your account, against the National Identity Management Commission (NIMC) records.
            Only if something doesn't match do you also take a selfie on Didit, which is matched to your NIMC photo.
          </li>
          <li>
            <b>Other countries:</b> you photograph an ID document and take a selfie on Didit.
          </li>
        </ul>
        <p>
          <b>What joinStudy keeps:</b> the result, the date, the country that issued the ID, its last 2 digits, and a one-way code made from the number. The code lets us spot the same ID
          on a second account, but the number can't be read back from it. We don't keep your NIN, your NIMC record, your ID photo, your selfie or your face data. Didit processes those
          for us under contract. We ask for your consent before the check.
        </p>
      </>
    ),
  },
  {
    id: "money",
    title: "Payments and payouts",
    body: (
      <ul>
        <li>Card payments are made on Flutterwave's secure page. Your card details go to Flutterwave, not to us. We keep the amount, the date and the card's last 4 digits.</li>
        <li>
          For payouts, Flutterwave checks your account and the name on it. We keep the account details encrypted until the payout is sent. The app shows only the bank, the last 4
          digits and the account name.
        </li>
        <li>We keep records of payments, payouts, invoices and receipts, as tax and accounting law requires.</li>
      </ul>
    ),
  },
  {
    id: "use",
    title: "How we use it, and why",
    body: (
      <ul>
        <li><b>To run joinStudy for you</b>, under our agreement with you: accounts, matching participants to studies, payments and payouts, messages and support.</li>
        <li><b>To keep joinStudy safe and fair</b>, as our legitimate interest and yours: one account per person, fraud and bot checks, and investigating reports.</li>
        <li><b>With your consent:</b> identity checks, connecting LinkedIn, and study alert emails. You can withdraw consent, but some studies need a verified account.</li>
        <li><b>To meet legal duties:</b> tax and accounting records, and lawful requests from authorities.</li>
      </ul>
    ),
  },
  {
    id: "researchers-see",
    title: "What researchers see",
    body: (
      <p>
        Researchers see a study-specific code for each participant, the status of their work, and what the participant gives them in the study. They don't see your name, email, phone
        number, ID, selfie or payout details. Answers you give inside a researcher's own survey or study tool are handled by that researcher under their own ethics approval and privacy notice.
      </p>
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <p>We don't sell personal information, and we don't use it for advertising. We share it only with:</p>
        <ul>
          <li><b>Didit</b>, for identity checks, and through Didit, NIMC for Nigerian NIN checks.</li>
          <li><b>Flutterwave</b>, for card payments and payouts.</li>
          <li><b>Brevo</b>, which sends our emails.</li>
          <li><b>PostHog</b>, our product analytics provider (see <a href="#analytics">Product analytics</a>).</li>
          <li><b>Cloudflare</b>, for the bot check on participant sign-up, and our cloud hosting and database providers.</li>
          <li><b>Google</b> or <b>LinkedIn</b>, only if you choose to sign in with Google or connect LinkedIn.</li>
          <li>Authorities, when the law requires it or to protect people from harm or fraud.</li>
          <li>A buyer or successor, if joinStudy is ever sold or merged. They would be bound by this policy.</li>
        </ul>
        <p>Each provider may use the information only to provide its service to us.</p>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Where your information goes",
    body: (
      <p>
        joinStudy is run from Canada, and our providers work in several countries. Your information may be stored or processed outside your country, including in Canada, the United
        States, the European Union and Nigeria. We use providers with appropriate safeguards and protect the information as this policy describes, wherever it is.
      </p>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <ul>
        <li>While your account is open.</li>
        <li>When you close your account, we delete your details, profile and messages.</li>
        <li>Records of payments and payouts are kept for 7 years, as the law requires, without your name.</li>
        <li>
          The one-way codes of your ID and payout account are kept for 12 months after closing. This stops the same person coming back as someone new. They can't be turned back
          into the numbers.
        </li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    body: (
      <p>
        We use encryption in transit, scrambled passwords, encrypted payout details, one-way codes instead of ID numbers, and access limited to the people who need it. No system is
        perfectly secure. If a breach puts you at real risk, we'll tell you and the authorities as the law requires.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>Depending on where you live, you can ask to see, correct, download or delete your personal information, object to some uses, or withdraw consent.</p>
        <ul>
          <li>Download your data, or close your account, in Settings.</li>
          <li>For anything else, email <Mail />. We reply within 30 days.</li>
        </ul>
        <p>
          You can also complain to a data protection authority: in Canada, the Office of the Privacy Commissioner of Canada; in Nigeria, the Nigeria Data Protection Commission;
          or the authority where you live, such as Ghana's Data Protection Commission, Kenya's Office of the Data Protection Commissioner, or your EU or UK authority.
        </p>
      </>
    ),
  },
  {
    id: "age",
    title: "Age",
    body: <p>joinStudy is for adults. We don't knowingly let anyone under 18 sign up. If we learn someone under 18 has, we close the account and delete their information.</p>,
  },
  {
    id: "analytics",
    title: "Product analytics",
    body: (
      <>
        <p>To see what works and where people get stuck, we measure how joinStudy is used, with our analytics provider PostHog. We use it only to improve joinStudy, never for advertising.</p>
        <ul>
          <li><b>Key steps</b>, such as signing up, getting verified, starting or finishing a study, paying for a study and receiving a payout, are recorded against your account number, with your country and how you found us. Never your name, email, phone number, ID or bank details. We do this to run and improve the service, as our legitimate interest.</li>
          <li><b>How pages are used</b> (pages visited, buttons clicked, errors): until you choose, this is counted anonymously and nothing is stored in your browser.</li>
          <li><b>If you choose Allow</b>, your browser keeps an anonymous identifier, and we may record your screen while you use joinStudy, as a replay of clicks and scrolling. Everything you type and all text on the page is hidden in recordings, and we never record identity checks, bank details, account settings, messages or the admin area.</li>
          <li><b>If you choose No thanks</b>, nothing about how you use the pages is sent from your browser.</li>
        </ul>
        <p>You can change your choice at any time with <b>Privacy choices</b> at the bottom of our website. Analytics data is kept for up to 12 months.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: (
      <p>
        We don't use advertising cookies. Your browser stores what's needed to keep you signed in and to sign you out after a period without activity, your privacy choice, and the
        link that first brought you to joinStudy (sent to us only when you sign up). If you allow analytics, PostHog stores an anonymous identifier. Cloudflare's bot check on
        participant sign-up may set its own cookie to tell people from bots.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: (
      <p>
        If we change this policy in a way that matters, we'll tell you by email or in the app before it applies. Questions or requests: Joinstudy Inc., Ottawa, Ontario, Canada · <Mail />.
      </p>
    ),
  },
];

export function Privacy() {
  return (
    <LegalDoc
      label="Privacy"
      title="Privacy Policy"
      lede="What we collect, why, who sees it, and your choices. We keep only what joinStudy needs."
      sections={PRIVACY}
    />
  );
}
