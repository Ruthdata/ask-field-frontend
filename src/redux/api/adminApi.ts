import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ApiSuccess } from "@/types/api.type";

/**
 * The admin dashboard (/admin) for the joinStudy team. Its own sign-in (an emailed code for emails in ADMIN_EMAILS)
 * and its own session, kept apart from participant and researcher sign-ins. The session lasts 8 hours, or until
 * this browser tab closes.
 */
const KEY = "js-admin-session";
export const adminSession = {
  get: () => {
    try {
      return sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (token: string) => {
    try {
      sessionStorage.setItem(KEY, token);
    } catch {
      /* private mode: the session lasts this page only */
    }
  },
  clear: () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* nothing to clear */
    }
  },
};

export type Counts = { organisations: number; participantChecks: number; cases: number; studies: number; invoices: number; appeals: number; payouts: number };
export type AdminAction = { _id: string; admin: string; action: string; target: string; note: string; createdAt: string };
export type OrgRow = {
  id: string; name: string; email: string; country: string; role: string; organizationName: string; organizationType: string;
  status: "none" | "pending" | "verified" | "rejected"; method: "sign-in-email" | "work-email" | "link" | null; checkedEmail: string | null; url: string | null;
  academicRole: "staff" | "student"; supervisorName: string | null; supervisorEmail: string | null;
  domain: string; domainUniversity: string | null; nameFitsDomain: boolean | null; hint: string | null; note: string | null; decidedBy: string | null;
  requestedAt: string | null; verifiedAt: string | null;
};
export type ParticipantRow = {
  id: string; name: string; firstName: string; lastName: string; email: string; country: string; status: string; method: string | null;
  reviewNote: string | null; selfieReason: string | null; diditSession: string | null; idLast2: string | null; attempts: number; joinedAt: string; closed: boolean;
};
export type CaseRow = { reference: string; kind: "help" | "report"; from: "participant" | "researcher"; what: string; name: string; email: string | null; study: { id: string; title: string; paused: boolean } | null; message: string; at: string };
export type StudyRow = {
  id: string; title: string; description: string; researcher: { name: string; email: string; organization: string; verified: boolean };
  countries: string[]; minutes: number | null; url: string | null; perPerson: number | null; places: number | null; currency: string;
  checks: { label: string; ok: boolean; note: string }[]; requestedAt: string | null;
};
export type InvoiceRow = { number: string; amount: number; currency: string; study: string; researcher: string; organization: string; at: string };
export type AppealRow = { id: string; code: string; study: { id: string; title: string }; decision: { reason: string; note: string }; appeal: { why: string; message: string; researcherAnswer: string; escalatedAt: string | null } };
export type PayoutRow = { reference: string; participant: string; amount: number; currency: string; local: string | null; bank: string; startedAt: string | null; submittedAt: string | null; batchId: string | null };
export type Clients = { ai: { email: string; name: string; organization: string; since: string | null }[]; labs: { email: string; name: string; organization: string; status: string; at: string }[] };

const TAGS = ["Overview", "Organisations", "Checks", "Participants", "Cases", "Studies", "Invoices", "Appeals", "Payouts", "Clients", "Activity"] as const;
// Any decision can change the counts, the record, and the list it came from.
const after = (...t: (typeof TAGS)[number][]) => ["Overview", "Activity", ...t] as (typeof TAGS)[number][];

export const adminApi = createApi({
  reducerPath: "adminApi",
  tagTypes: [...TAGS],
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_URL}/admin`,
    prepareHeaders: (h) => {
      const t = adminSession.get();
      if (t) h.set("authorization", `Bearer ${t}`);
      return h;
    },
  }),
  endpoints: (b) => ({
    askCode: b.mutation<ApiSuccess<{ message: string }>, { email: string }>({ query: (body) => ({ url: "/auth/code", method: "POST", body }) }),
    verifyCode: b.mutation<ApiSuccess<{ token: string; email: string; expiresInHours: number }>, { email: string; code: string }>({ query: (body) => ({ url: "/auth/verify", method: "POST", body }) }),
    me: b.query<ApiSuccess<{ email: string }>, void>({ query: () => "/me" }),
    overview: b.query<ApiSuccess<{ counts: Counts; recent: AdminAction[] }>, void>({ query: () => "/overview", providesTags: ["Overview"] }),
    activity: b.query<ApiSuccess<AdminAction[]>, void>({ query: () => "/activity", providesTags: ["Activity"] }),

    organisations: b.query<ApiSuccess<{ pending: OrgRow[]; recent: OrgRow[] }>, void>({ query: () => "/organisations", providesTags: ["Organisations"] }),
    decideOrganisation: b.mutation<ApiSuccess<OrgRow>, { id: string; decision: "verified" | "rejected"; note?: string }>({
      query: ({ id, ...body }) => ({ url: `/organisations/${id}`, method: "POST", body }),
      invalidatesTags: after("Organisations"),
    }),

    checks: b.query<ApiSuccess<ParticipantRow[]>, void>({ query: () => "/participants/checks", providesTags: ["Checks"] }),
    decideCheck: b.mutation<ApiSuccess<unknown>, { id: string; decision: "approve" | "reject" | "duplicate"; note?: string }>({
      query: ({ id, ...body }) => ({ url: `/participants/${id}/check`, method: "POST", body }),
      invalidatesTags: after("Checks", "Participants"),
    }),
    findParticipants: b.query<ApiSuccess<ParticipantRow[]>, string>({ query: (q) => ({ url: "/participants", params: { q } }), providesTags: ["Participants"] }),
    renameParticipant: b.mutation<ApiSuccess<ParticipantRow>, { id: string; firstName: string; lastName: string; reason: string }>({
      query: ({ id, ...body }) => ({ url: `/participants/${id}/name`, method: "POST", body }),
      invalidatesTags: after("Participants", "Checks"),
    }),

    cases: b.query<ApiSuccess<CaseRow[]>, void>({ query: () => "/cases", providesTags: ["Cases"] }),
    answerCase: b.mutation<ApiSuccess<unknown>, { reference: string; reply?: string; note: string }>({
      query: ({ reference, ...body }) => ({ url: `/cases/${encodeURIComponent(reference)}`, method: "POST", body }),
      invalidatesTags: after("Cases"),
    }),
    releaseStudy: b.mutation<ApiSuccess<unknown>, { id: string; note: string }>({
      query: ({ id, note }) => ({ url: `/studies/${id}/release`, method: "POST", body: { note } }),
      invalidatesTags: after("Cases"),
    }),

    studies: b.query<ApiSuccess<StudyRow[]>, void>({ query: () => "/studies", providesTags: ["Studies"] }),
    decideStudy: b.mutation<ApiSuccess<unknown>, { id: string; decision: "approve" | "changes" | "reject"; note?: string }>({
      query: ({ id, ...body }) => ({ url: `/studies/${id}`, method: "POST", body }),
      invalidatesTags: after("Studies"),
    }),
    invoices: b.query<ApiSuccess<InvoiceRow[]>, void>({ query: () => "/invoices", providesTags: ["Invoices"] }),
    invoicePaid: b.mutation<ApiSuccess<unknown>, { number: string; note?: string }>({
      query: ({ number, note }) => ({ url: `/invoices/${encodeURIComponent(number)}/paid`, method: "POST", body: { note } }),
      invalidatesTags: after("Invoices", "Studies"),
    }),

    appeals: b.query<ApiSuccess<AppealRow[]>, void>({ query: () => "/appeals", providesTags: ["Appeals"] }),
    decideAppeal: b.mutation<ApiSuccess<unknown>, { id: string; outcome: "overturn" | "uphold"; note: string }>({
      query: ({ id, ...body }) => ({ url: `/appeals/${id}`, method: "POST", body }),
      invalidatesTags: after("Appeals"),
    }),

    payouts: b.query<ApiSuccess<PayoutRow[]>, void>({ query: () => "/payouts", providesTags: ["Payouts"] }),
    settlePayout: b.mutation<ApiSuccess<unknown>, { reference: string; decision: "sent" | "requeue" | "fail"; note: string }>({
      query: ({ reference, ...body }) => ({ url: `/payouts/${encodeURIComponent(reference)}`, method: "POST", body }),
      invalidatesTags: after("Payouts"),
    }),

    clients: b.query<ApiSuccess<Clients>, void>({ query: () => "/clients", providesTags: ["Clients"] }),
    switchAi: b.mutation<ApiSuccess<unknown>, { email: string; enabled: boolean }>({ query: (body) => ({ url: "/clients/ai", method: "POST", body }), invalidatesTags: after("Clients") }),
    switchLab: b.mutation<ApiSuccess<unknown>, { email: string; accepted: boolean }>({ query: (body) => ({ url: "/clients/founding-lab", method: "POST", body }), invalidatesTags: after("Clients") }),
  }),
});

export const {
  useAskCodeMutation, useVerifyCodeMutation, useMeQuery, useOverviewQuery, useActivityQuery,
  useOrganisationsQuery, useDecideOrganisationMutation, useChecksQuery, useDecideCheckMutation, useFindParticipantsQuery, useRenameParticipantMutation,
  useCasesQuery, useAnswerCaseMutation, useReleaseStudyMutation, useStudiesQuery, useDecideStudyMutation, useInvoicesQuery, useInvoicePaidMutation,
  useAppealsQuery, useDecideAppealMutation, usePayoutsQuery, useSettlePayoutMutation, useClientsQuery, useSwitchAiMutation, useSwitchLabMutation,
} = adminApi;
