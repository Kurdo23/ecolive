import { create } from "zustand";
import type {QuestionaryState} from "@/domain/interfaces/QuestionaryState.ts";

export const useQuestionaryStore = create<QuestionaryState>((set) => ({
    loading: false,
    error: null,
    success: false,
    hasQuestionary: null,

    checkQuestionary: async (userId: string) => {
        set({ loading: true, error: null });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getLastQuestionaryId`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId }),
                }
            );

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const result = await response.json();

            set({
                hasQuestionary: result.idQuestionary !== null,
                loading: false,
            });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Erreur lors de la vérification du questionnaire";

            set({
                hasQuestionary: false,
                loading: false,
                error: message,
            });
        }
    },

    submitQuestionary: async (userId, answers) => {
        set({ loading: true, error: null, success: false });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/submitQuestionary`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId, answers, isSimulation: true }),
                }
            );

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const result = await response.json();
            if (result.error) throw new Error(result.error);

            set({
                loading: false,
                success: true,
                hasQuestionary: true,
            });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Erreur lors de l'envoi du questionnaire";

            set({ loading: false, error: message, success: false });
        }
    },

    reset: () => set({ loading: false, error: null, success: false, hasQuestionary: null }),
}));
