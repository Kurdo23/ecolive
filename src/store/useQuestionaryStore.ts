import { create } from "zustand";
import type { QuestionaryState } from "@/domain/interfaces/QuestionaryState";
import * as questionaryService from "@/api/questionaryService";
import type {QuestionaryAnswers} from "@/domain/interfaces/QuestionaryAnswers.ts";

export const useQuestionaryStore = create<QuestionaryState>((set) => ({
    loading: false,
    error: null,
    success: false,
    hasQuestionary: null,

    checkQuestionary: async (userId: string) => {
        set({ loading: true, error: null });

        try {
            const lastId = await questionaryService.getLastQuestionaryId(userId);
            set({ hasQuestionary: lastId !== null, loading: false });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Erreur lors de la vérification du questionnaire";
            set({ hasQuestionary: false, loading: false, error: message });
        }
    },

    submitQuestionary: async (userId: string, answers: QuestionaryAnswers) => {
        set({ loading: true, error: null, success: false });

        try {
            await questionaryService.submitQuestionary(userId, answers);
            set({ loading: false, success: true, hasQuestionary: true });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Erreur lors de l'envoi du questionnaire";
            set({ loading: false, error: message, success: false });
        }
    },

    reset: () => set({ loading: false, error: null, success: false, hasQuestionary: null }),
}));
