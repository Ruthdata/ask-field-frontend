import { apiSlice } from "./slices/appSlice";
import type { ApiSuccess } from "@/types/api.type";
import type { StudyMethod } from "./homeApi";

export type PlanStep = "basics" | "audience" | "setup" | "pay";

export interface Question { text: string; answers: { text: string; qualifies: boolean }[] }
export interface Plan {
  basics?: {
    title?: string; internalName?: string; description?: string; sensitive?: boolean; warning?: string;
    consent?: { mode: "joinstudy" | "own"; text: string };
    ethics?: { body: string; reference: string };
  };
  audience?: {
    countries?: string[]; includeDiaspora?: boolean;
    regions?: string[];
    linkedinOnly?: boolean; minAge?: number; maxAge?: number; genders?: string[]; languages?: string[];
    education?: string; employment?: string; students?: string; questions?: Question[];
    quota?: { by: "gender" | "language"; groups: { value: string; places: number }[] } | null;
  };
  setup?: Record<string, unknown>;
  pay?: { perPerson?: number; places?: number; opens?: "approved" | "date"; opensAt?: string | null; closes?: "full" | "date"; closesAt?: string | null; review?: "manual" | "auto" };
}

export interface PlanView {
  surveyId: string;
  projectId: string;
  method: StudyMethod;
  status: "draft" | "live" | "closed";
  /** Stage 5: where it is in launching. */
  launchStage: "none" | "awaiting-payment" | "checking" | "changes-needed" | "ready" | "rejected";
  name: string;
  plan: Plan;
  missing: Record<PlanStep, string[]>;
  done: Record<PlanStep, boolean>;
  ready: boolean;
  returnLink: string | null;
  figures: { places: number; minutes: number; perPerson: number; hourly: number; feeRate: number; pay: number; fee: number; total: number; currency: string };
  minHourlyPay: number | null;
  recommendedHourlyPay?: number | null;
  organization: { name: string; verified: boolean };
  fields?: Record<string, string>;
}

/** Stage 4: the study planner (backend: /api/surveys/:id/plan…). */
export const planApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getPlan: b.query<ApiSuccess<PlanView>, string>({
      query: (id) => `/surveys/${id}/plan`,
      providesTags: (_r, _e, id) => [{ type: "Surveys", id }],
    }),
    // Participant Stage 2: the countries, places and languages participants can answer.
    getParticipantOptions: b.query<ApiSuccess<{ countries: string[]; regions: Record<string, { label: string; list: string[] }>; languages: Record<string, string[]>; genders: { value: string; label: string }[]; linkedinAvailable?: boolean }>, void>({
      query: () => "/participant-options",
    }),
    getMatchCount: b.query<ApiSuccess<{ count: number; total: number }>, { id: string; v: number }>({
      query: ({ id }) => `/surveys/${id}/plan/match`,
    }),
    // Alpha feedback: delete an unpaid draft. "Surveys" refreshes the home and studies lists.
    deleteDraftStudy: b.mutation<ApiSuccess<{ deleted: string }>, string>({
      query: (id) => ({ url: `/surveys/${id}`, method: "DELETE" }),
      invalidatesTags: ["Surveys"],
    }),
    savePlanStep: b.mutation<ApiSuccess<PlanView>, { id: string; step: PlanStep; data: Record<string, unknown>; final?: boolean }>({
      query: ({ id, step, data, final }) => ({ url: `/surveys/${id}/plan/${step}`, method: "PUT", body: { data, final: !!final } }),
      // Keep the planner's copy current without a refetch (the summary column reads it).
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(planApi.util.upsertQueryData("getPlan", id, data));
        } catch (err) {
          const view = (err as { error?: { data?: { data?: { view?: PlanView } } } })?.error?.data?.data?.view;
          if (view) dispatch(planApi.util.upsertQueryData("getPlan", id, { success: true, message: "", data: view }));
        }
      },
      invalidatesTags: ["Researchers"],
    }),
    // ---------- participants ----------
    screenForStudy: b.mutation<ApiSuccess<{ surveyActionId: string; status: string }>, { id: string; answers: number[] }>({
      query: ({ id, answers }) => ({ url: `/surveys/${id}/screen`, method: "POST", body: { answers } }),
    }),
    studyStartLink: b.mutation<ApiSuccess<{ url: string; surveyActionId: string; book?: boolean }>, { id: string; consent: boolean }>({
      query: ({ id, consent }) => ({ url: `/surveys/${id}/start-link`, method: "POST", body: { consent } }),
    }),
    finishByCode: b.mutation<ApiSuccess<{ status: string; outcome: "paid" | "review" | "late" | "late-over"; amount: number; currency: string; surveyId: string }>, string>({
      query: (code) => ({ url: `/surveys/done/${encodeURIComponent(code)}`, method: "POST" }),
      invalidatesTags: ["Surveys", "Wallet", "Studies"],
    }),
  }),
});

export const {
  useGetParticipantOptionsQuery,
  useGetPlanQuery,
  useGetMatchCountQuery,
  useSavePlanStepMutation,
  useDeleteDraftStudyMutation,
  useScreenForStudyMutation,
  useStudyStartLinkMutation,
  useFinishByCodeMutation,
} = planApi;
