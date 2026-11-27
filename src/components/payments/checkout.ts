import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCheckCardPaymentMutation } from "@/redux/api/launchApi";

/** Sends the researcher to Flutterwave's hosted card page. They come back to the page the server chose. */
export function goToCheckout(url: string) {
  window.location.assign(url);
}

/**
 * Back from Flutterwave's checkout, the page has ?status=…&tx_ref=JSPAY-<fundingId>&transaction_id=….
 * Those can be typed by anyone, so they're never trusted: the server asks Flutterwave how the payment went.
 * Clears them from the address bar once checked. `outcome` is the server's answer.
 */
export function useCheckoutReturn(surveyId: string) {
  const [params, setParams] = useSearchParams();
  const [check] = useCheckCardPaymentMutation();
  const ref = params.get("tx_ref") || "";
  const fundingId = ref.startsWith("JSPAY-") ? ref.slice(6) : "";
  const [state, setState] = useState<{ checking: boolean; outcome: string | null; cancelled: boolean }>({ checking: Boolean(fundingId), outcome: null, cancelled: false });
  const ran = useRef(false);
  useEffect(() => {
    if (!fundingId || ran.current) return;
    ran.current = true;
    const cancelled = params.get("status") === "cancelled";
    check({ fundingId, id: surveyId })
      .unwrap()
      .then((r) => setState({ checking: false, outcome: r.data.status, cancelled }))
      .catch(() => setState({ checking: false, outcome: null, cancelled }))
      .finally(() => {
        const next = new URLSearchParams(params);
        for (const k of ["status", "tx_ref", "transaction_id"]) next.delete(k);
        setParams(next, { replace: true });
      });
  }, [fundingId, surveyId, params, setParams, check]);
  return state;
}
