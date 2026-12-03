import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CURRENCY_NAME, aboutLocal, formatMoney } from "@/lib/study";
import { downloadStatement, useGetMoneyQuery, type MoneyView } from "@/redux/api/moneyApi";
import { DISPLAY } from "../studies/studyText";
import { methodName, payoutDay } from "./methodText";

/**
 * Participant canvas 6.1: the balance in US dollars, where it goes, and the statement.
 * Payouts are automatic: every Friday at 8 pm UTC the whole approved balance goes to the saved bank account.
 */
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function Money() {
  const { data, isLoading, isError, refetch } = useGetMoneyQuery(undefined, { refetchOnMountOrArgChange: true, pollingInterval: 30000 });
  const m = data?.data;
  const saved = (useLocation().state as { saved?: boolean } | null)?.saved;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 text-[#120e22]">
      <h1 style={DISPLAY} className="m-0 text-[30px] font-bold leading-none tracking-tight">Your money</h1>
      {saved && <div role="status" className="rounded-2xl bg-[#f0fdf4] px-4 py-3 text-[15px] text-[#166534]">Saved. Your payouts go there now.</div>}
      {isLoading && <div className="h-72 animate-pulse rounded-[22px] bg-gray-100" aria-busy="true" />}
      {isError && <div role="alert" className="rounded-2xl bg-orange-50 px-4 py-3 text-orange-900">We couldn't load your money. <button type="button" className="font-semibold underline" onClick={() => refetch()}>Try again</button></div>}
      {m && <Body m={m} />}
    </div>
  );
}

function Body({ m }: { m: MoneyView }) {
  const [problem, setProblem] = useState("");
  const cur = m.currency;
  const below = m.ready > 0 && m.ready < m.minPayout;
  const when = payoutDay(m.nextPayoutAt).split(",")[0];
  const can = !m.automatic && !!m.method && !m.holdUntil && m.onWay === 0 && m.ready >= m.minPayout;
  const held = m.holdUntil
    ? `Payouts are paused until ${new Date(m.holdUntil).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} because your payout method changed.`
    : "";
  const note = !m.payoutsOpen
    ? `Payouts to ${m.country} are coming soon. Your balance is safe and keeps growing until then.`
    : !m.method
      ? "Add your bank account so we can pay you."
      : m.onWay > 0
        ? "Your payout is in this week's run. Open it below to see where it is."
        : held
          ? held
          : below
            ? `Paid out from ${formatMoney(m.minPayout, cur)}${aboutLocal(m.minPayout, m.localCurrency, m.localRate) ? ` (${aboutLocal(m.minPayout, m.localCurrency, m.localRate)})` : ""}. ${formatMoney(m.minPayout - m.ready, cur)} to go.`
            : m.ready > 0
              ? m.automatic
                ? `Goes to your ${methodName(m.method)} automatically on ${when}, 8 pm UTC.`
                : `To your ${methodName(m.method)}, in the next weekly payout (${when}).`
              : "Nothing ready yet. Approved studies land here.";
  const download = async () => {
    setProblem("");
    try {
      await downloadStatement();
    } catch (err) {
      setProblem((err as Error).message);
    }
  };
  return (
    <>
      <section aria-labelledby="h-ready" className="flex flex-col gap-1.5 rounded-[22px] bg-[#120e22] p-5 text-white">
        <h2 id="h-ready" className="m-0 text-[14px] font-normal text-[#bdb6de]">{m.automatic ? "Ready for the next payout" : "Ready to cash out"}</h2>
        <b style={DISPLAY} className="text-[44px] leading-none text-[#f0c93a]">{formatMoney(m.ready, cur)}</b>
        {aboutLocal(m.ready, m.localCurrency, m.localRate) && (
          <span className="text-[15px] text-[#ece9fa]">{aboutLocal(m.ready, m.localCurrency, m.localRate)} at today's rate</span>
        )}
        <span className="text-[14px] text-[#bdb6de]">{note}</span>
        {!m.payoutsOpen ? null : !m.method ? (
          <Link to="/dashboard/participant/earnings/method" className="mt-2.5 flex h-[50px] items-center justify-center rounded-full bg-[#f0c93a] font-semibold text-[#251d00] no-underline">Add your bank account</Link>
        ) : m.automatic ? (
          <span className="mt-2.5 flex items-center gap-2 rounded-2xl bg-[#1c1634] px-3.5 py-3 text-[13.5px] text-[#d9d4f0]">
            <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full bg-[#f0c93a]" />
            Paid automatically every Friday, 8 pm UTC. Nothing to request.
          </span>
        ) : can ? (
          <Link to="/dashboard/participant/earnings/cash-out" className="mt-2.5 flex h-[50px] items-center justify-center rounded-full bg-[#f0c93a] font-semibold text-[#251d00] no-underline">Cash out</Link>
        ) : (
          <span aria-disabled="true" className="mt-2.5 flex h-[50px] items-center justify-center rounded-full bg-[#3a3352] font-semibold text-[#8f89aa]">Cash out</span>
        )}
      </section>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1 rounded-2xl border border-[#ebe9f2] bg-white p-3.5">
          <span className="text-[13px] text-[#646080]">Waiting for approval</span>
          <b style={DISPLAY} className="text-[24px]">{formatMoney(m.waiting, cur)}</b>
          {m.waitingCount > 0 ? <Link to="/dashboard/participant/my-studies" className="text-[13px] text-[#120e22]">{m.waitingCount === 1 ? "1 study" : `${m.waitingCount} studies`}</Link> : <span className="text-[13px] text-[#646080]">Nothing waiting</span>}
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-[#ebe9f2] bg-white p-3.5">
          <span className="text-[13px] text-[#646080]">On its way</span>
          <b style={DISPLAY} className="text-[24px]">{formatMoney(m.onWay, cur)}</b>
          <span className="text-[13px] text-[#646080]">Paid out every Friday, 8 pm UTC</span>
        </div>
      </div>
      {m.payoutsOpen && (
        <Link to="/dashboard/participant/earnings/method" className="flex items-center justify-between gap-3 rounded-2xl border border-[#ebe9f2] bg-white px-4 py-3.5 text-[#120e22] no-underline">
          <span className="flex flex-col gap-0.5">
            <span className="text-[13px] text-[#646080]">Paid to</span>
            <b className="text-[15px]">{m.method ? `${methodName(m.method)} · ${m.method.accountName}` : "Not set yet"}</b>
          </span>
          <span className="text-[14px] font-semibold">{m.method ? "Change" : "Add"}</span>
        </Link>
      )}
      <section aria-labelledby="h-st" className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between">
          <h2 id="h-st" className="m-0 text-[17px] font-semibold">Statement</h2>
          {m.lines.length > 0 && <button type="button" onClick={download} className="py-2 text-[14px] text-[#120e22] underline underline-offset-2">Download</button>}
        </div>
        {problem && <div role="alert" className="rounded-xl bg-orange-50 px-3 py-2 text-[14px] text-orange-900">{problem}</div>}
        {m.lines.length === 0 && <p className="m-0 py-3 text-[14.5px] text-[#646080]">Nothing yet. Studies you're paid for and your payouts show here.</p>}
        {m.lines.map((l) =>
          l.kind === "earning" ? (
            <div key={l.id} className="flex justify-between gap-3 border-b border-[#ebe9f2] py-3">
              <span className="flex flex-col gap-0.5"><span className="text-[15px]">{l.title}</span><span className="text-[13px] text-[#646080]">{day(l.at)} · approved</span></span>
              <b className="whitespace-nowrap text-[15px] text-[#166534]">+{formatMoney(l.amount, l.currency)}</b>
            </div>
          ) : (
            <Link key={l.id} to={`/dashboard/participant/earnings/payouts/${l.id}`} className="flex justify-between gap-3 border-b border-[#ebe9f2] py-3 text-[#120e22] no-underline">
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px]">{l.title}</span>
                <span className={`text-[13px] ${l.status === "failed" ? "text-[#9a3412]" : "text-[#646080]"}`}>
                  {day(l.at)} · {l.status === "failed" ? "returned to your balance" : l.status === "queued" ? `goes out ${payoutDay(l.queuedFor).split(",")[0]}` : l.status}{l.localAmount != null && l.localCurrency ? ` · ${formatMoney(l.localAmount, l.localCurrency)}` : ""}
                </span>
              </span>
              <b className={`whitespace-nowrap text-[15px] ${l.status === "failed" ? "text-[#9b97b3] line-through" : ""}`}>−{formatMoney(l.amount, l.currency)}</b>
            </Link>
          )
        )}
      </section>
      <p className="m-0 text-[13.5px] leading-normal text-[#646080]">
        {!m.payoutsOpen
          ? <>Studies pay in US dollars. Payouts open in Nigeria first; your balance waits safely until {m.country} is added.</>
          : m.automatic
            ? <>Studies pay in US dollars. Every Friday at 8 pm UTC (9 pm in Lagos) your whole approved balance, from {formatMoney(m.minPayout, cur)}{aboutLocal(m.minPayout, m.localCurrency, m.localRate) ? ` (${aboutLocal(m.minPayout, m.localCurrency, m.localRate)})` : ""}, goes to your bank in {(m.localCurrency && CURRENCY_NAME[m.localCurrency]) || "your own currency"} at that day's rate. joinStudy doesn't charge you for it.</>
            : <>Studies pay in US dollars. You cash out in your own currency, from {formatMoney(m.minPayout, cur)}. joinStudy doesn't charge you to cash out.</>}
      </p>
    </>
  );
}
