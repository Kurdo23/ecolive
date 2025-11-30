import { create } from "zustand";
import type { QuestionarySummaryState } from "@/domain/interfaces/QuestionarySummaryState";
import * as questionarySummaryService from "@/api/questionarySummaryService";

export const useQuestionarySummaryStore = create<QuestionarySummaryState>((set) => ({
    answers: [],
    loading: false,
    error: null,

    fetchSummary: async (userId: string) => {
        set({ loading: true, error: null, answers: [] });

        try {
            const data = await questionarySummaryService.getQuestionarySummary(userId);
            set({ answers: data, loading: false });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : JSON.stringify(err);
            set({ error: message, loading: false });
        }
    },

    reset: () => set({ answers: [], loading: false, error: null }),
}));
