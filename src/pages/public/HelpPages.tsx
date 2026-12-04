import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PublicPage } from "@components/marketing/PublicPage";
import { PARTICIPANT_HELP, RESEARCHER_HELP, plainText, type HelpGroup } from "@/content/help";
import Rich from "@/content/Rich";
import { VIDEOS } from "@/content/guides";
import { ROUTES, SUPPORT_EMAIL } from "@/lib/site";
import { Cta, Related, Walkthrough } from "./parts";

/**
 * The public Help pages (/help/participants and /help/researchers): the same answers as the in-app Help, open to
 * anyone and to search engines, so questions like "how do I delete my joinStudy account" find a real answer.
 */
function HelpList({ groups }: { groups: HelpGroup[] }) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => words.every((w) => `${g.title} ${i.q} ${plainText(i.a)}`.toLowerCase().includes(w))) }))
      .filter((g) => g.items.length);
  }, [groups, query]);
  return (
    <div className="help">
      <div className="field">
        <label htmlFor="help-q">Search the answers</label>
        <input id="help-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example: payout, NIN, close account" />
      </div>
      {!shown.length && <p className="none">Nothing matches that. Try other words, or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>}
      {shown.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h2>{g.title}</h2>
          <div className="qa">
            {g.items.map((i) => (
              <details key={i.q} open={query.trim().length > 2}>
                <summary>{i.q}<i aria-hidden="true" /></summary>
                <p><Rich text={i.a} /></p>
              </details>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function ParticipantHelp() {
  return (
    <PublicPage label="Help · Participants" title="Help for participants" lede="Getting verified, getting paid, staying safe, and your account. Already signed in? The same answers are in Help in your dashboard, with a form to write to us.">
      <Walkthrough {...VIDEOS.participant} />
      <HelpList groups={PARTICIPANT_HELP} />
      <p className="after">
        Still stuck? Sign in and use <b>Help → Contact joinStudy</b>, or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We never ask for your PIN, password, BVN or OTP.
      </p>
      <Cta title="Take part in paid studies" text="Free to join. Verify once, and get paid every Friday for approved studies." to={ROUTES.participantSignup} label="Sign up as a participant" second={{ to: "/guides/is-joinstudy-legit", label: "How payouts and verification work" }} />
      <Related links={[{ to: "/guides/is-joinstudy-legit", label: "Is joinStudy legit? How verification and payouts work" }, { to: "/help/researchers", label: "Help for researchers" }, { to: ROUTES.privacy, label: "Privacy Policy" }]} />
    </PublicPage>
  );
}

export function ResearcherHelp() {
  return (
    <PublicPage label="Help · Researchers" title="Help for researchers" lede="Running studies, paying, reviewing work, verifying your organisation, and your account. Signed in? Help in your dashboard has the same answers and a form to reach us.">
      <Walkthrough {...VIDEOS.researcher} />
      <HelpList groups={RESEARCHER_HELP} />
      <p className="after">
        Still stuck? Sign in and use <b>Help → Write to us</b> (we answer within 1 working day), or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
      <Cta title="Run your first study" text="Verified participants in Nigeria, Ghana and Kenya. You see the full cost before you pay." to={ROUTES.researcherSignup} label="Create a researcher account" second={{ to: "/guides", label: "Read the guides" }} />
      <Related
        links={[
          { to: "/guides/recruit-participants-nigeria-ghana-kenya", label: "Recruiting participants in Nigeria, Ghana and Kenya" },
          { to: "/guides/ethics-review", label: "joinStudy for your ethics review" },
          { to: "/guides/fair-pay", label: "Fair pay for research participants" },
          { to: "/help/participants", label: "Help for participants" },
        ]}
      />
    </PublicPage>
  );
}

/** /help: choose which help. */
export function HelpHome() {
  return (
    <PublicPage label="Help" title="How can we help?" lede="Answers for people who take part in studies, and for researchers who run them.">
      <div className="choose">
        <Link to="/help/participants">
          <span><b>I take part in studies</b><small>Verification, payouts, safety, your account</small></span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link to="/help/researchers">
          <span><b>I run studies</b><small>Studies, payments, reviewing work, verification</small></span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link to="/guides">
          <span><b>Guides</b><small>Longer reads: recruiting, ethics review, fair pay, staying safe</small></span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      <p className="after">Can't find it? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </PublicPage>
  );
}
