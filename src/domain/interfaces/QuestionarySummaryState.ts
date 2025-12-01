import type {AnswerSummary} from "@/domain/interfaces/AnswerSummary.ts";

export interface QuestionarySummaryState {
    answers: AnswerSummary[];
    loading: boolean;
    error: string | null;
    fetchSummary: (userId: string) => Promise<void>;
    reset: () => void;
}