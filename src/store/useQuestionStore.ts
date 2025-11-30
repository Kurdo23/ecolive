import { create } from "zustand";
import type { QuestionStore } from "@/domain/interfaces/QuestionStore.ts";
import { fetchQuestionsFromSupabase } from "@/api/questionService.ts";
import type {Question} from "@/domain/types/Question.ts";
import type {Category} from "@/domain/interfaces/Category.ts";

export const useQuestionStore = create<QuestionStore>((set) => ({
    questions: [] as Question[],
    categories: [] as Category[],
    loading: false,
    error: null,

    fetchQuestions: async () => {
        set({ loading: true, error: null });

        try {
            const result = await fetchQuestionsFromSupabase();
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
