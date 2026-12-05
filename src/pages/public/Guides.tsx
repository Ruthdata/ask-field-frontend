import { useState, type ReactNode } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { PublicPage } from "@components/marketing/PublicPage";
import { GUIDES, VIDEOS, guideBySlug, type Guide } from "@/content/guides";
import { ROUTES, SUPPORT_EMAIL } from "@/lib/site";
import { formatMoney } from "@/lib/study";
import { useGetPricingQuery } from "@/redux/api/setupApi";
import { Cta, Related, Walkthrough } from "./parts";

/**
 * The guides: a few lasting pages written for what people search for (not a blog). Prices and pay floors come live
 * from the server (/api/pricing), so they never go stale. Facts from outside joinStudy carry their source and date;
 * check them when you update `updated` in src/content/guides.ts.
 */

const pct = (n?: number) => (typeof n === "number" ? `${Math.round(n * 1000) / 10}%` : "…");
const usd = (n?: number | null) => (typeof n === "number" ? formatMoney(n, "USD") : "…");
const dateOf = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

function GuidePage({ guide, children }: { guide: Guide; children: ReactNode }) {
  return (
    <PublicPage label={guide.audience === "participants" ? "Guide · Participants" : "Guide · Researchers"} title={guide.title} lede={guide.description}>
      <div className="legal guide">
        <p className="updated">Updated {dateOf(guide.updated)} · {guide.minutes} min read</p>
        {children}
      </div>
    </PublicPage>
  );
}

const Mail = () => <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>;

/* ------------------------------------------------------------------ index ------------------------------------------------------------------ */

export function GuidesIndex() {
  return (
    <PublicPage label="Guides" title="Guides" lede="Plain answers to the questions people ask before they join: for participants who want to know it's safe, and for researchers planning studies in Africa.">
      <div className="choose">
        {GUIDES.map((g) => (
          <Link key={g.slug} to={`/guides/${g.slug}`}>
            <span>
              <b>{g.title}</b>
              <small>{g.audience === "participants" ? "For participants" : "For researchers"} · {g.short}</small>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
      <p className="after">
        Looking for a quick answer? See <Link to="/help/participants">Help for participants</Link> or <Link to="/help/researchers">Help for researchers</Link>.
      </p>
    </PublicPage>
  );
}

/** /guides/:slug */
export function GuideRoute() {
  const { slug = "" } = useParams();
  const guide = guideBySlug(slug);
  if (!guide) return <Navigate to="/guides" replace />;
  const Body = BODIES[guide.slug];
  return (
    <GuidePage guide={guide}>
      <Body />
    </GuidePage>
  );
}

/* --------------------------------------------------------- 1. Is joinStudy legit? --------------------------------------------------------- */

function Legit() {
  const pricing = useGetPricingQuery().data?.data;
  return (
    <>
      <section>
        <p>
          Paid-survey scams are common, so it's right to ask. Here is exactly how joinStudy works: who runs it, how you're checked, how you're paid, and the signs that something isn't us.
        </p>
        <Walkthrough {...VIDEOS.participant} />
      </section>

      <section>
        <h2>Who runs joinStudy</h2>
        <p>
          joinStudy is run by <b>Joinstudy Inc.</b>, a company registered in Canada, with its office in Ottawa. Researchers at universities, research institutes, non-profits and companies use it to
          find people for surveys, interviews and product tests, and pay for each study <b>before</b> it goes live. That money is what you're paid from.
        </p>
        <p>
          Our only website is <b>joinstudy.io</b>, and our emails come from joinstudy.io addresses. Our <Link to={ROUTES.terms}>Terms</Link> and <Link to={ROUTES.privacy}>Privacy Policy</Link> say
          what we do, in plain words.
        </p>
      </section>

      <section>
        <h2>Why you verify, and what we keep</h2>
        <p>Researchers pay for answers from real people, each taking part once. So everyone verifies once, before their first study:</p>
        <ul>
          <li><b>In Nigeria:</b> you type your NIN. Our verification partner, Didit, checks it with the National Identity Management Commission (NIMC) in seconds. Only if something doesn't match do you also take a quick selfie.</li>
          <li><b>In Ghana and Kenya:</b> you photograph an ID and take a live selfie on Didit.</li>
        </ul>
        <p>
          <b>joinStudy never stores your NIN, your NIMC record, your ID photo or your selfie.</b> We keep only the result, the date and the last 2 digits of the number, plus a one-way code that stops the
          same ID being used on a second account. Researchers never see your name, email, phone number or bank details: they see a study code like P-07.
        </p>
      </section>

      <section>
        <h2>How you're paid</h2>
        <ol className="steps">
          <li><b>Take a study.</b> Each study shows what it pays and how long it takes before you start.</li>
          <li><b>The researcher approves your work.</b> If they don't decide within 7 days, it's approved automatically. If they decline it, they must give a reason, and you can ask about it.</li>
          <li><b>Every Friday at 8 pm UTC (9 pm in Lagos)</b> we send your whole approved balance, from {usd(pricing?.minPayoutAmount)}, to your own bank account, in naira, through our payout partner Flutterwave. You don't need to ask, and joinStudy charges you no fee.</li>
        </ol>
        <p>
          Studies are priced in US dollars because most researchers pay from abroad; your app shows what that is in naira at today's rate. Payouts are open in <b>Nigeria</b> first. In Ghana and Kenya you can
          take studies now, and your balance waits safely until payouts open in your country.
        </p>
        <p>
          joinStudy sets a minimum for every study: at least {usd(pricing?.minHourlyPay)} an hour. Read <Link to="/guides/fair-pay">how we think about fair pay</Link>.
        </p>
      </section>

      <section>
        <h2>Red flags: stop if a "study" does any of these</h2>
        <p>joinStudy and real studies <b>never</b>:</p>
        <ul>
          <li>ask for your bank PIN, password, BVN or a one-time code (OTP);</li>
          <li>ask you to pay anything, for "registration", "activation" or to "unlock" money;</li>
          <li>move you to WhatsApp, Telegram or another website to finish or to get paid;</li>
          <li>contact you first from a phone number promising money.</li>
        </ul>
        <p>
          If a study on joinStudy does any of these, report it from the study's page. Serious reports from several people pause a study straight away while we look. If you already shared bank details,
          call your bank now.
        </p>
      </section>

      <section>
        <h2>How we keep studies honest</h2>
        <ul>
          <li>Researchers pay for every study before it opens, so the money for your pay is already there.</li>
          <li>Every study is checked automatically for fair pay, a clear description and a working link, and our team can review it before it goes live.</li>
          <li>Researchers who verify their university or organisation show a <b>Verified</b> badge with the official name.</li>
          <li>If you think a decision on your work is wrong and the researcher doesn't fix it, joinStudy looks at it, and can approve and pay it.</li>
        </ul>
      </section>

      <Cta title="Ready to take part?" text="Free to join. Verify once, and get paid every Friday for approved studies." to={ROUTES.participantSignup} label="Sign up as a participant" second={{ to: "/help/participants", label: "More answers in Help" }} />
      <Related links={[{ to: "/help/participants", label: "Help for participants" }, { to: ROUTES.privacy, label: "Privacy Policy" }]} />
    </>
  );
}

/* ---------------------------------------------------- 2. Recruiting in Nigeria, Ghana, Kenya ---------------------------------------------------- */

function Recruit() {
  const pricing = useGetPricingQuery().data?.data;
  return (
    <>
      <section>
        <p>
          joinStudy recruits verified adults in <b>Nigeria, Ghana and Kenya</b>. Every participant has proved who they are once (a NIN checked with NIMC in Nigeria; an ID and live selfie elsewhere), so
          each person can take your study only once. This guide covers who you can reach, how to target and screen them, what to pay, and how to run each kind of study.
        </p>
        <Walkthrough {...VIDEOS.researcher} />
      </section>

      <section>
        <h2>Who you can reach, and how to target them</h2>
        <p>In <b>Who you need</b>, narrow your audience with:</p>
        <ul>
          <li><b>Country, and states, regions or counties</b> within it (for example Lagos and Kano, Greater Accra, or Nairobi County).</li>
          <li><b>Age</b> (18 to 100) and <b>gender</b>.</li>
          <li><b>Languages they speak well</b>: English and Nigerian Pidgin, Hausa, Yoruba and Igbo; Twi, Fante, Ewe and Ga; Swahili, Kikuyu, Luo and more.</li>
          <li><b>Education, work and student status</b>, using each country's own terms (WAEC/NECO, WASSCE, KCSE; OND/HND).</li>
          <li><b>Devices</b>: phone, computer or tablet.</li>
        </ul>
        <p>
          As you set filters, the planner shows how many verified people match. If a group looks hard to reach, it says so before you pay. To balance your sample, set a <b>quota</b> by gender or language.
        </p>
      </section>

      <section>
        <h2>Screen with up to 3 questions</h2>
        <p>
          For anything the filters don't cover ("Do you own a small business?", "Have you used a mobile loan app this year?"), add up to 3 screening questions and tick the answers that qualify. People who
          don't qualify never see your study, and you don't pay for them. Avoid giving away the "right" answer in the question.
        </p>
      </section>

      <section>
        <h2>Choose a method</h2>
        <ul>
          <li><b>Survey</b>: use your own tool (Qualtrics, Google Forms, KoboToolbox, SurveyMonkey…). We send people to your link with a participant code, and they come back with your finish link or code.</li>
          <li><b>Interview</b>: set the times you're free each week; people book a slot, with an optional standby in case someone doesn't show.</li>
          <li><b>Focus group</b>: set session times and group size, and add 1 or 2 extra people per group to cover drop-outs.</li>
          <li><b>Product test</b>: give a website or app link and the tasks to try, with feedback by survey or screen recording.</li>
        </ul>
      </section>

      <section>
        <h2>What to pay, and what it costs</h2>
        <p>
          You set the pay per person. It must be at least <b>{usd(pricing?.minHourlyPay)} an hour</b>, and we suggest <b>{usd(pricing?.recommendedHourlyPay)} an hour</b>. Our fee is{" "}
          <b>{pct(pricing?.platformFeeRate)}</b> of participant pay, or <b>{pct(pricing?.academicFeeRate)}</b> for verified universities, research institutes, non-profits and government. You see the full cost before you
          pay, and unused money comes back when the study closes. See <Link to="/guides/fair-pay">Fair pay for research participants in Africa</Link> and its calculator.
        </p>
      </section>

      <section>
        <h2>Design for the people you're recruiting</h2>
        <ul>
          <li><b>Build for phones first.</b> Most participants take part on a phone, often on mobile data they pay for. Keep pages light and avoid large videos or downloads.</li>
          <li><b>Keep it short.</b> State the real time in the study, and test it on a phone. If people regularly take longer than you said, raise the pay.</li>
          <li><b>Write simply</b>, and say if you need a specific language. Offer local-language versions if your tool supports them.</li>
          <li><b>Never ask for bank details, BVN, NIN or passwords</b> in your study. We tell participants to report any study that does, and it gets paused.</li>
          <li><b>Plan interviews in their time zone</b>: West Africa (WAT, UTC+1), Ghana (UTC+0) and Kenya (EAT, UTC+3). Evenings and weekends often suit people who work.</li>
        </ul>
      </section>

      <section>
        <h2>After people take part</h2>
        <p>
          Review work in <b>To review</b>. Approve good work and decline only with a clear reason (failed attention checks, no real effort, a wrong finish code): participants see it and can ask you about it.
          Anything you don't decide within 7 days is approved and paid automatically. Participants are paid every Friday.
        </p>
      </section>

      <Cta title="Plan your study" text="Create an account and set up your audience: you'll see how many people match before you pay." to={ROUTES.researcherSignup} label="Create a researcher account" second={{ to: "/guides/ethics-review", label: "Preparing your ethics review" }} />
      <Related links={[{ to: "/guides/ethics-review", label: "joinStudy for your ethics review" }, { to: "/guides/fair-pay", label: "Fair pay for research participants" }, { to: "/help/researchers", label: "Help for researchers" }]} />
    </>
  );
}

/* ------------------------------------------------------------- 3. Ethics review ------------------------------------------------------------- */

const ETHICS_TEXT = `Participants will be recruited through joinStudy (joinstudy.io), a research participant platform run by Joinstudy Inc., Ottawa, Canada. Participants are adults (18 or over) in [Nigeria / Ghana / Kenya] who have created a joinStudy account and verified their identity once through joinStudy's identity partner, Didit (in Nigeria, a National Identification Number check against NIMC records; elsewhere, an identity document and a live selfie). joinStudy keeps only the result of that check.

Only people who match the study's eligibility criteria see it. Before taking part, they read a description of the study, how long it takes, what it pays and the consent information, and choose whether to take part; they can stop at any time. The research team does not receive participants' names, contact details, identity documents or bank details: each participant is identified by a study-specific code.

Participants are paid [amount] in US dollars for approved participation. Pay is credited to their joinStudy balance and sent weekly to their own bank account through Flutterwave, a licensed payment provider. The research team reviews each submission; anything not reviewed within 7 days is approved automatically, and participants can ask joinStudy to review a declined submission.

Study data are collected in [name of survey tool / interview platform] under this protocol; joinStudy does not receive participants' answers. joinStudy handles account, identity and payment data as described in its Privacy Policy (joinstudy.io/privacy), in line with data protection law in the participants' countries.`;

function Ethics() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ETHICS_TEXT);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <>
      <section>
        <p>
          Ethics boards ask the same questions about any recruitment platform: who the participants are, how they consent, who can identify them, where the data goes, and how they're paid. Here are joinStudy's
          answers, and a description you can paste into your application. Check it against your own protocol and change what's in brackets.
        </p>
      </section>

      <section>
        <h2>Consent</h2>
        <ul>
          <li>Before anyone starts, they see your study's title, description, time, pay and any content warning.</li>
          <li><b>Choose how consent works</b>: paste your consent information into joinStudy, and participants must agree to it before they can start; or collect consent yourself at the start of your survey.</li>
          <li>Mark a study as <b>sensitive</b> to show a warning before people decide.</li>
          <li>Add your <b>ethics committee and approval reference</b>: participants see them on the study page.</li>
          <li>Participants can stop at any time, and can message you through joinStudy without sharing contact details.</li>
        </ul>
      </section>

      <section>
        <h2>Who the participants are</h2>
        <p>
          Adults (18+) who signed up themselves. Each is verified once with our identity partner Didit: a NIN checked against NIMC records in Nigeria, or an ID document and live selfie elsewhere. One person can have one
          account, and each person can take your study once.
        </p>
      </section>

      <section>
        <h2>Anonymity: what you see, and what you don't</h2>
        <p>
          You see a study-specific code for each person (P-01, P-02…), their status, and what they give you in your study. You never see their name, email, phone number, ID, selfie or bank details. The code is
          passed to your survey tool so you can match responses and payments without identifying anyone. If your design needs identifiable data, collect it in your study under your own approved protocol.
        </p>
      </section>

      <section>
        <h2>Data: what joinStudy holds, and where</h2>
        <ul>
          <li><b>Answers to your study stay in your tool.</b> joinStudy doesn't receive them.</li>
          <li><b>Identity checks stay with Didit.</b> joinStudy keeps the result, the date, the last 2 digits and a one-way code, never the NIN, ID image or selfie.</li>
          <li><b>Payments</b> run through Flutterwave. Payout details are stored encrypted; payment records are kept 7 years, as tax law requires, without the name after an account closes.</li>
          <li>Data may be processed in Canada, the United States, the European Union and Nigeria, with appropriate safeguards (see the <Link to={ROUTES.privacy}>Privacy Policy</Link>).</li>
          <li>We follow the data protection law where participants live, including Nigeria's Data Protection Act 2023, Ghana's Data Protection Act 2012 (Act 843) and Kenya's Data Protection Act 2019.</li>
        </ul>
      </section>

      <section>
        <h2>Payment</h2>
        <p>
          You pay for the study before it opens: participant pay plus our fee. Every study must pay at least the hourly floor in our <Link to="/guides/fair-pay">fair-pay guide</Link>. Participants are paid in
          US dollars, sent weekly to their own bank account; you approve each submission, and anything you don't review within 7 days is approved automatically. A participant can ask about a declined
          submission, and joinStudy reviews disputes you don't settle.
        </p>
      </section>

      <section>
        <h2>Text for your application</h2>
        <p>Paste this into your protocol or IRB form, then edit the parts in brackets.</p>
        <pre className="copybox">{ETHICS_TEXT}</pre>
        <button type="button" className="btn btn-sun" onClick={copy}>{copied ? "Copied" : "Copy the text"}</button>
        <p>
          Need something else for your board, such as a letter or our data processing terms? Email <Mail />.
        </p>
      </section>

      <Cta title="Ready to plan your study?" text="Set up your audience and consent, and see the full cost before you pay." to={ROUTES.researcherSignup} label="Create a researcher account" second={{ to: "/guides/recruit-participants-nigeria-ghana-kenya", label: "Recruiting in Nigeria, Ghana and Kenya" }} />
      <Related links={[{ to: ROUTES.privacy, label: "Privacy Policy" }, { to: ROUTES.terms, label: "Terms of Service" }, { to: "/guides/fair-pay", label: "Fair pay for research participants" }]} />
    </>
  );
}

/* --------------------------------------------------------------- 4. Fair pay --------------------------------------------------------------- */

function FairPay() {
  const pricing = useGetPricingQuery().data?.data;
  return (
    <>
      <section>
        <p>
          Researchers outside Africa often ask whether they should pay "local rates". Participants ask whether studies pay enough to be worth their time and data. Our answer is a fixed floor for everyone,
          a suggested rate that we recommend, and full transparency about both.
        </p>
      </section>

      <section>
        <h2>joinStudy's rates</h2>
        <ul>
          <li><b>Floor: {usd(pricing?.minHourlyPay)} an hour.</b> A study can't go live below it.</li>
          <li><b>Suggested: {usd(pricing?.recommendedHourlyPay)} an hour.</b> The planner starts here and warns you below it.</li>
          <li>The hourly rate is worked out from the time you state. If people regularly take longer, raise the pay.</li>
        </ul>
      </section>

      <section>
        <h2>How that compares with local minimum wages</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Country</th><th>Legal minimum wage (late 2026)</th><th>Source</th></tr>
            </thead>
            <tbody>
              <tr><td>Nigeria</td><td>₦70,000 a month (national, since July 2024), about ₦400 an hour for full-time work</td><td><a href="https://wageindicator.org/en-ng/work-in-nigeria/minimum-wage" target="_blank" rel="noreferrer noopener">WageIndicator</a></td></tr>
              <tr><td>Ghana</td><td>GH₵21.77 a day in 2026, rising to GH₵25.04 on 1 January 2027</td><td><a href="https://www.graphic.com.gh/news/general-news/ghana-news-minimum-wage-rises-to-ghc25-04-in-2027-ghc28-79-for-2028.html" target="_blank" rel="noreferrer noopener">Graphic Online</a></td></tr>
              <tr><td>Kenya</td><td>KSh 18,047 a month for a general worker in Nairobi, Mombasa, Kisumu, Nakuru and Eldoret (from 1 May 2026)</td><td><a href="https://www.the-star.co.ke/business/2026-06-06-cotu-backs-new-wage-rise-as-businesses-brace-for-higher-labour-costs" target="_blank" rel="noreferrer noopener">The Star</a></td></tr>
            </tbody>
          </table>
        </div>
        <p>
          At late-2026 exchange rates, an hour at our floor is worth more than a full day at the legal minimum in Nigeria and Ghana, and more than half a day in Kenya's cities. That is deliberate.
        </p>
      </section>

      <section>
        <h2>Why we don't use "local rates"</h2>
        <ul>
          <li><b>Minimum wages are a legal floor, not a fair price</b>, and many have lost value to inflation. Nigeria's is under review for exactly that reason.</li>
          <li><b>Taking part has real costs</b>: mobile data, airtime, power and time that could be spent earning.</li>
          <li><b>Your research is often funded at rich-country rates.</b> Paying the same people a fraction of what a participant in London or Toronto earns for the same task is hard to defend to an ethics board, and to participants.</li>
          <li><b>Underpaid participants rush.</b> Fair pay buys attention, honest answers and people who come back.</li>
        </ul>
      </section>

      <section>
        <h2>Can pay be too high?</h2>
        <p>
          Ethics boards also worry about "undue inducement": pay so high that people feel pressed to take part, or are tempted to misreport themselves to qualify. Our suggested rate sits well within what
          researchers pay on international platforms, and our screening questions are never shown with the "right" answer marked. If your study is long, sensitive or asks a lot, pay more and explain why
          in your ethics application.
        </p>
      </section>

      <section>
        <h2>Work out your pay</h2>
        <PayCalculator min={pricing?.minHourlyPay ?? null} suggested={pricing?.recommendedHourlyPay ?? null} fee={pricing?.platformFeeRate} academic={pricing?.academicFeeRate} />
      </section>

      <Cta title="Plan a fairly paid study" text="The planner shows the hourly rate, the fee and the full cost as you go." to={ROUTES.researcherSignup} label="Create a researcher account" second={{ to: "/guides/ethics-review", label: "joinStudy for your ethics review" }} />
      <Related links={[{ to: "/guides/recruit-participants-nigeria-ghana-kenya", label: "Recruiting in Nigeria, Ghana and Kenya" }, { to: "/guides/is-joinstudy-legit", label: "How participants are paid" }]} />
    </>
  );
}

function PayCalculator({ min, suggested, fee, academic }: { min: number | null; suggested: number | null; fee?: number; academic?: number }) {
  const [minutes, setMinutes] = useState("15");
  const [pay, setPay] = useState(suggested ? String(Math.round((suggested / 4) * 100) / 100) : "2");
  const [people, setPeople] = useState("100");
  const m = Number(minutes);
  const p = Number(pay);
  const n = Number(people);
  const ok = m > 0 && p > 0 && n > 0;
  const hourly = ok ? (p * 60) / m : 0;
  const verdict = !ok ? "" : min != null && hourly < min ? `Below the ${usd(min)} floor: this study couldn't go live.` : suggested != null && hourly < suggested ? `Above the floor, below the suggested ${usd(suggested)}.` : "At or above the suggested rate.";
  return (
    <div className="calc">
      <div className="calc-in">
        <div className="field"><label htmlFor="c-min">Minutes it takes</label><input id="c-min" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/[^\d]/g, ""))} /></div>
        <div className="field"><label htmlFor="c-pay">Pay per person (US$)</label><input id="c-pay" inputMode="decimal" value={pay} onChange={(e) => setPay(e.target.value.replace(/[^\d.]/g, ""))} /></div>
        <div className="field"><label htmlFor="c-n">People</label><input id="c-n" inputMode="numeric" value={people} onChange={(e) => setPeople(e.target.value.replace(/[^\d]/g, ""))} /></div>
      </div>
      {ok && (
        <div className="calc-out" aria-live="polite">
          <div><span>Hourly rate</span><b>{usd(Math.round(hourly * 100) / 100)}</b></div>
          <div><span>Participant pay</span><b>{usd(p * n)}</b></div>
          {typeof fee === "number" && <div><span>Total with the {pct(fee)} fee</span><b>{usd(Math.round(p * n * (1 + fee) * 100) / 100)}</b></div>}
          {typeof academic === "number" && <div><span>Verified academic ({pct(academic)})</span><b>{usd(Math.round(p * n * (1 + academic) * 100) / 100)}</b></div>}
          <p className={hourly < (min ?? 0) ? "bad" : ""}>{verdict}</p>
        </div>
      )}
    </div>
  );
}

/* ----------------------------------------------------- 5. Online recruitment without fraud ----------------------------------------------------- */

const LANGER = "https://surveyinsights.org/?p=20106";
const SILBER = "https://pmc.ncbi.nlm.nih.gov/articles/PMC12220199";

function Fraud() {
  return (
    <>
      <section>
        <p>
          Many researchers recruit survey participants in Nigeria, Ghana and Kenya with Facebook or other social-media ads, paying in airtime or mobile money. It reaches a lot of people cheaply. It also
          attracts people who take the survey several times, game the quotas or rush. Two recent studies show what happens, and what fixes it.
        </p>
      </section>

      <section>
        <h2>What went wrong in a Nigerian Facebook survey</h2>
        <p>
          Langer and colleagues recruited Nigerian adults through Facebook ads and paid them in phone credit (<a href={LANGER} target="_blank" rel="noreferrer noopener">Survey Methods: Insights from the Field, 2025</a>). In
          their first round:
        </p>
        <ul>
          <li><b>Repeat entries:</b> of 3,485 responses, 538 shared a phone number with another response and 736 came from a device already used. Cookies didn't stop it, and it was worst at the highest incentive.</li>
          <li><b>Gamed quotas:</b> once a state quota filled, "prefer not to say" became 78% of one day's answers about where people lived.</li>
          <li><b>Made-up profiles:</b> only 35.5% gave consistent answers to four background questions across rounds, and only 14% had clicked an ad aimed at the state they reported.</li>
          <li><b>Rushing:</b> the median completion time was about 5 minutes for a survey piloted at about 10.</li>
          <li><b>Drop-off:</b> 76% of first-round respondents didn't complete the second round. The ad was also shared on a tech blog, pulling in people outside the target.</li>
        </ul>
      </section>

      <section>
        <h2>What fixed it</h2>
        <p>
          In their second strategy the team asked people to <b>register first</b> (no survey straight away), dropped duplicate registrations, sent <b>personal single-use links</b>, and contacted people
          on WhatsApp instead of SMS. Consistent background answers rose to 79.8%, straight-lining halved, median time rose to about 9 to 10 minutes, and second-round drop-off fell to 7%.
        </p>
        <p>
          A second study, across six African countries (<a href={SILBER} target="_blank" rel="noreferrer noopener">Silber, Rohr and Priebe, JMIR 2025</a>, about 10,600 respondents recruited on Facebook), found that offering any incentive raised
          willingness to take part substantially, and the type of incentive (cash, voucher or lottery) made little difference. Trust in the organisation asking also mattered.
        </p>
      </section>

      <section>
        <h2>The lessons, whichever way you recruit</h2>
        <ol className="steps">
          <li><b>Know who each person is</b>, so one person can't answer five times.</li>
          <li><b>Don't let people in straight from an ad.</b> Register, check, then invite.</li>
          <li><b>Give each person their own single-use link</b> and a way back that proves they finished.</li>
          <li><b>Set quotas from data collected before the study</b>, not from answers people give while trying to qualify.</li>
          <li><b>Pay fairly and reliably.</b> A steady, fair rate attracts people who come back; a high one-off prize attracts gamers.</li>
          <li><b>Be a name people trust</b>: say who's running the study and how people are paid.</li>
        </ol>
      </section>

      <section>
        <h2>How joinStudy builds those in</h2>
        <ul>
          <li><b>One verified person, one account.</b> Every participant is checked once: a NIN matched against NIMC records in Nigeria, an ID and live selfie elsewhere. The same ID can't open a second account.</li>
          <li><b>No walk-ins.</b> People join joinStudy first and fill in their profile; your study is shown only to those who already match it.</li>
          <li><b>Each person takes your study once</b>, with a place held for them and a participant code passed to your survey tool. They finish through your link or code.</li>
          <li><b>Targeting and quotas use profile answers given before anyone sees your study</b>, and your screening questions never show the "right" answer.</li>
          <li><b>Flags for what to check:</b> very fast finishes, missing finish links, past rejections. You approve or decline each submission with a reason.</li>
          <li><b>Fair, predictable pay:</b> an hourly floor on every study, paid every Friday to the participant's own bank account.</li>
        </ul>
        <p>
          Profile answers are still self-reported, so keep attention checks in your survey. And social-media ads still make sense for some designs, such as very large samples or groups not yet on joinStudy.
          Read <Link to="/guides/recruit-participants-nigeria-ghana-kenya">how to recruit on joinStudy</Link> and <Link to="/guides/fair-pay">what to pay</Link>.
        </p>
      </section>

      <Cta title="Recruit verified participants" text="See how many verified people match your study before you pay." to={ROUTES.researcherSignup} label="Create a researcher account" second={{ to: "/guides/ethics-review", label: "joinStudy for your ethics review" }} />
      <Related links={[{ to: "/guides/recruit-participants-nigeria-ghana-kenya", label: "Recruiting in Nigeria, Ghana and Kenya" }, { to: "/guides/fair-pay", label: "Fair pay for research participants" }, { to: "/help/researchers", label: "Help for researchers" }]} />
    </>
  );
}

const BODIES: Record<string, () => ReactNode> = {
  "online-recruitment-africa-fraud": Fraud,
  "is-joinstudy-legit": Legit,
  "recruit-participants-nigeria-ghana-kenya": Recruit,
  "ethics-review": Ethics,
  "fair-pay": FairPay,
};
