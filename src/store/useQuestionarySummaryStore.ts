import { create } from "zustand";
import type {AnswerSummary} from "@/domain/interfaces/AnswerSummary.ts";
import type {QuestionarySummaryState} from "@/domain/interfaces/QuestionarySummaryState.ts";

export const useQuestionarySummaryStore = create<QuestionarySummaryState>((set) => ({
    answers: [],
    loading: false,
    error: null,

    fetchSummary: async (userId: string) => {
        set({ loading: true, error: null, answers: [] });
        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getQuestionarySummary`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId }),
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const data: AnswerSummary[] = await response.json();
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
