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
export type Count = { key: string | null; count: number };
export type Step = { label: string; count: number; ofStart: number; ofPrevious: number };
export type Money = { currency: string; total: number; count: number }[];
export type Metrics = {
  range: { from: string | null; to: string | null; generatedAt: string };
  totals: { participants: number; researchers: number; verifiedParticipants: number };
  signups: {
    participants: number;
    researchers: number;
    weekly: { participants: { week: string; count: number }[]; researchers: { week: string; count: number }[] };
    monthly: { month: string; participants: number; researchers: number; participantsChange: number | null; participantsTotal: number; researchersTotal: number }[];
  };
  funnels: { participants: Step[]; researchers: Step[] };
  acquisition: {
    trackingSince: string | null;
    channels: { participants: Count[]; researchers: Count[] };
    sources: { participants: Count[]; researchers: Count[] };
    campaigns: { participants: Count[]; researchers: Count[] };
    referrers: Count[];
    researcherReferrers: Count[];
    heardFrom: { participants: Count[]; researchers: Count[] };
    landingPages: Count[];
    researcherLandingPages: Count[];
    referrals: { participants: number; researchers: number; referrers: number };
  };
  engagement: {
    participants: Depth & { ofSignups: number; firstStudy: FirstTime };
    researchers: { published: Depth; paid: Depth; ofSignups: number; firstPublished: FirstTime };
    studies: { filledInPeriod: number; medianHoursToFill: number | null };
    takes: { total: number; screenedOutRate: number; droppedRate: number; approvalRate: number; medianMinutes: number | null };
  };
  participants: { countries: Count[]; verification: Count[]; verificationMethods: Count[]; genders: Count[]; ages: Count[] };
  activity: { studiesCreated: number; studiesPublished: number; takesStarted: number; takesFinished: number; takesApproved: number; activeParticipants30d: number; activeResearchers30d: number; signedIn30d: { participants: number; researchers: number }; activeUsers: { participants: Active; researchers: Active } };
  money: { paidIn: Money; participantPay: Money; fees: Money; payoutsSent: Money };
};
export type Depth = { atLeastOnce: number; twiceOrMore: number; fiveOrMore: number };
export type FirstTime = { people: number; medianDays: number | null };
export type Active = { day: number; week: number; month: number };

type PersonBase = {
  id: string; name: string; email: string; country: string | null; joinedAt: string; lastActiveAt: string | null; signedUpWith: string;
  emailConfirmed: boolean; profileComplete: boolean; closed: boolean; heardFrom: string | null; referred: boolean; invitedBy: string | null; invited: number;
  acquisition: { channel: string; source: string | null; medium: string | null; campaign: string | null; referrer: string | null; landingPath: string | null } | null;
};
export type Person =
  | (PersonBase & { type: "participant"; verification: string; verifiedWith: string | null; studies: { started: number; screenedOut: number; finished: number; approved: number; declined: number; left: number }; money: { earned: Money; paidOut: Money } })
  | (PersonBase & { type: "researcher"; organization: string | null; organizationType: string | null; organisationCheck: string; academicRole: string | null; studies: { drafts: number; live: number; closed: number; firstPublishedAt: string | null }; money: { paidIn: Money } });

// ---------------------------------------------------------------- people lists, person page, email, studies
export type PersonType = "participant" | "researcher";
export type DirFilters = Record<string, string>;
export type ParticipantListRow = {
  type: "participant"; id: string; name: string; email: string; country: string | null; joinedAt: string; lastActiveAt: string | null;
  status: "open" | "suspended" | "closed"; emailConfirmed: boolean; profileComplete: boolean; verification: string; channel: string | null; heardFrom: string | null;
  news: boolean; waiting: boolean; studiesFinished: number; earned: string; tags: string[];
};
export type ResearcherListRow = {
  type: "researcher"; id: string; name: string; email: string; country: string | null; joinedAt: string; lastActiveAt: string | null;
  status: "open" | "suspended" | "closed"; emailConfirmed: boolean; profileComplete: boolean; organization: string | null; organizationType: string | null; orgCheck: string;
  channel: string | null; heardFrom: string | null; news: boolean; studies: { drafts: number; live: number; closed: number }; paidIn: string; tags: string[];
};
export type DirectoryPage = { rows: (ParticipantListRow | ResearcherListRow)[]; total: number; page: number; pageSize: number; description: string };
export type DirectoryOptions = { participant: { countries: string[]; tags: string[] }; researcher: { countries: string[]; orgTypes: string[]; tags: string[] } };
export type PersonDetail = Person & {
  firstName: string; lastName: string; status: "open" | "suspended" | "closed"; suspension: { at: string; reason: string; by: string } | null;
  emails: { news: boolean; studyAlerts: boolean; pendingEmail: string | null };
  about: Record<string, string | string[] | boolean | null>;
  activity: {
    studyId: string; study: string; status: string; stage?: string; method?: string; places?: number | null; finished?: number; approved?: number;
    startedAt?: string; submittedAt?: string | null; reviewedAt?: string | null; amount?: number | null; currency?: string | null; minutes?: number | null;
    declineReason?: string | null; appeal?: string | null; createdAt?: string; publishedAt?: string | null; closedAt?: string | null;
  }[];
  transactions: { kind: string; status: string; amount: number; currency: string; reference: string | null; at: string; note: string | null }[];
  cases: { reference: string; kind: string; topic: string | null; status: string; at: string; message: string; resolution: string | null }[];
  messages: { id: string; subject: string; kind: string; by: string; at: string; status: string }[];
  history: { admin: string; action: string; note: string; at: string }[];
  tags: string[];
  notes: { id: string; by: string; text: string; at: string }[];
};
export type Audience = { type: PersonType; filters?: DirFilters; ids?: string[] };
export type MessageKind = "service" | "news";
export type MessagePreview = { description: string; matching: number; recipients: number; leftOutNoNews: number; tooMany: boolean; max: number; sample: { name: string; email: string }[] };
export type SentMessage = {
  id: string; by: string; kind: MessageKind; subject: string; body: string; audience: string; type: PersonType | null;
  total: number; sent: number; failed: number; status: "sending" | "sent" | "failed" | "interrupted"; at: string; finishedAt: string | null;
};
export type StudyListRow = {
  id: string; title: string; method: string; status: string; stage: string; researcher: { id: string; name: string; email: string; organization: string | null } | null;
  places: number | null; payPerPerson: number | null; currency: string | null; started: number; finished: number; approved: number;
  createdAt: string; publishedAt: string | null; closedAt: string | null; closedReason: string | null;
};
export type StudyDetail = {
  id: string; title: string; description: string; method: string; status: string; stage: string; link: string | null;
  audience: { countries: string[]; ages: string | null; genders: string[] }; places: number | null; payPerPerson: number | null; minutes: number | null; currency: string | null;
  researcher: { id: string; name: string; email: string; organization: string | null; orgCheck: string } | null;
  dates: { created: string; published: string | null; closed: string | null; closedReason: string | null };
  counts: Record<string, number>; paidIn: { currency: string; total: number }[];
  funding: { status: string; amount: number; currency: string; provider: string | null; at: string }[];
  cases: { reference: string; kind: string; reason: string | null; status: string; at: string }[];
  participants: { id: string; code: string | null; name: string; email: string | null; country: string | null; status: string; startedAt: string; submittedAt: string | null; minutes: number | null; amount: number | null }[];
};

export type Clients = { ai: { email: string; name: string; organization: string; since: string | null }[]; labs: { email: string; name: string; organization: string; status: string; at: string }[] };

const TAGS = ["Metrics", "People", "Directory", "Person", "Messages", "AllStudies", "Overview", "Organisations", "Checks", "Participants", "Cases", "Studies", "Invoices", "Appeals", "Payouts", "Clients", "Activity"] as const;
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
    metrics: b.query<ApiSuccess<Metrics>, { from?: string; to?: string }>({ query: (params) => ({ url: "/metrics", params }), providesTags: ["Metrics"] }),
    directoryOptions: b.query<ApiSuccess<DirectoryOptions>, void>({ query: () => "/directory/options", providesTags: ["Directory"] }),
    directory: b.query<ApiSuccess<DirectoryPage>, { type: PersonType; params: Record<string, string> }>({
      query: ({ type, params }) => ({ url: `/directory/${type}s`, params }),
      providesTags: ["Directory"],
    }),
    exportDirectory: b.query<ApiSuccess<{ csv: string; count: number; capped: boolean; description: string }>, { type: PersonType; params: Record<string, string> }>({
      query: ({ type, params }) => ({ url: `/directory/${type}s/export`, params }),
      keepUnusedDataFor: 0,
    }),
    person: b.query<ApiSuccess<PersonDetail>, { type: PersonType; id: string }>({ query: ({ type, id }) => `/person/${type}/${id}`, providesTags: ["Person"] }),
    setTags: b.mutation<ApiSuccess<{ tags: string[] }>, { type: PersonType; id: string; tags: string[] }>({
      query: ({ type, id, tags }) => ({ url: `/person/${type}/${id}/tags`, method: "PUT", body: { tags } }),
      invalidatesTags: ["Person", "Directory", "Activity"],
    }),
    addNote: b.mutation<ApiSuccess<unknown>, { type: PersonType; id: string; text: string }>({
      query: ({ type, id, text }) => ({ url: `/person/${type}/${id}/notes`, method: "POST", body: { text } }),
      invalidatesTags: ["Person"],
    }),
    deleteNote: b.mutation<ApiSuccess<unknown>, { type: PersonType; id: string; noteId: string }>({
      query: ({ type, id, noteId }) => ({ url: `/person/${type}/${id}/notes/${noteId}`, method: "DELETE" }),
      invalidatesTags: ["Person"],
    }),
    personAction: b.mutation<ApiSuccess<unknown>, { type: PersonType; id: string; action: "suspend" | "unsuspend" | "resend-confirmation" | "confirm-email"; reason?: string; note?: string }>({
      query: ({ type, id, action, reason, note }) => ({ url: `/person/${type}/${id}/${action}`, method: "POST", body: reason !== undefined ? { reason } : note !== undefined ? { note } : {} }),
      invalidatesTags: after("Person", "Directory"),
    }),
    previewMessage: b.mutation<ApiSuccess<MessagePreview>, { audience: Audience; kind: MessageKind }>({ query: (body) => ({ url: "/messages/preview", method: "POST", body }) }),
    testMessage: b.mutation<ApiSuccess<{ sentTo: string }>, { audience: Audience; kind: MessageKind; subject: string; body: string }>({ query: (body) => ({ url: "/messages/test", method: "POST", body }) }),
    sendMessage: b.mutation<ApiSuccess<SentMessage>, { audience: Audience; kind: MessageKind; subject: string; body: string; confirmCount: number }>({
      query: (body) => ({ url: "/messages", method: "POST", body }),
      invalidatesTags: after("Messages", "Person"),
    }),
    messages: b.query<ApiSuccess<SentMessage[]>, void>({ query: () => "/messages", providesTags: ["Messages"] }),
    allStudies: b.query<ApiSuccess<{ rows: StudyListRow[]; total: number; page: number; pageSize: number }>, Record<string, string>>({
      query: (params) => ({ url: "/studies/all", params }),
      providesTags: ["AllStudies"],
    }),
    study: b.query<ApiSuccess<StudyDetail>, string>({ query: (id) => `/study/${id}`, providesTags: ["AllStudies"] }),
    people: b.query<ApiSuccess<Person[]>, { q: string; type?: "participant" | "researcher" | "all" }>({ query: (params) => ({ url: "/people", params }), providesTags: ["People"] }),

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
      invalidatesTags: after("Participants", "Checks", "Person", "Directory"),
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
  useAskCodeMutation, useVerifyCodeMutation, useMeQuery, useOverviewQuery, useActivityQuery, useMetricsQuery, usePeopleQuery,
  useDirectoryOptionsQuery, useDirectoryQuery, useLazyExportDirectoryQuery, usePersonQuery, useSetTagsMutation, useAddNoteMutation, useDeleteNoteMutation,
  usePersonActionMutation, usePreviewMessageMutation, useTestMessageMutation, useSendMessageMutation, useMessagesQuery, useAllStudiesQuery, useStudyQuery,
  useOrganisationsQuery, useDecideOrganisationMutation, useChecksQuery, useDecideCheckMutation, useFindParticipantsQuery, useRenameParticipantMutation,
  useCasesQuery, useAnswerCaseMutation, useReleaseStudyMutation, useStudiesQuery, useDecideStudyMutation, useInvoicesQuery, useInvoicePaidMutation,
  useAppealsQuery, useDecideAppealMutation, usePayoutsQuery, useSettlePayoutMutation, useClientsQuery, useSwitchAiMutation, useSwitchLabMutation,
} = adminApi;
