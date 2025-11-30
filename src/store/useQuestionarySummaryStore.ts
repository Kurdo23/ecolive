import { create } from "zustand";
import type { QuestionarySummaryState } from "@/domain/interfaces/QuestionarySummaryState";
import * as questionarySummaryService from "@/api/questionarySummaryService";

/**
 * Zustand store pour gérer le résumé des réponses aux questionnaires d'un utilisateur.
 *
 * Ce store gère :
 * - Les réponses (`answers`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 */
export const useQuestionarySummaryStore = create<QuestionarySummaryState>((set) => ({
    /** Liste des réponses de l'utilisateur */
    answers: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,

    /**
     * Récupère le résumé des réponses d'un utilisateur depuis le service `questionarySummaryService`.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     *
     * @example
     * ```ts
     * const summaryStore = useQuestionarySummaryStore.getState();
     * await summaryStore.fetchSummary("user_123");
     * console.log(summaryStore.answers);
     * ```
     */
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

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ answers: [], loading: false, error: null }),
}));
