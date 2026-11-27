import { useGetHomeQuery } from "@/redux/api/homeApi";

/** Can this workspace plan AI evaluation studies itself? Otherwise they request a managed pilot. */
export function useAiEvaluationAllowed() {
  return !!useGetHomeQuery().data?.data.account.aiEvaluation;
}
