import { create } from "zustand";
import type { QuestionStore } from "@/domain/interfaces/QuestionStore.ts";

export const useQuestionStore = create<QuestionStore>((set) => ({
    questions: [],
    categories: [],
    loading: false,
    error: null,

    fetchQuestions: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getQuestions`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
            });

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const result = await response.json();
            set({
                questions: result.questions,
                categories: result.categories,
                loading: false,
            });
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Erreur inconnue";
            set({
                error: errorMessage,
                loading: false,
            });
        }
    },

    reset: () => set({ questions: [], categories: [], loading: false, error: null }),
}));
