import { create } from "zustand";
import type { QuestionaryState } from "@/domain/interfaces/QuestionaryState";
import * as questionaryService from "@/api/questionaryService";
import type { QuestionaryAnswers } from "@/domain/interfaces/QuestionaryAnswers.ts";

/**
 * Zustand store pour gérer l'état des questionnaires d'un utilisateur.
 *
 * Ce store gère :
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - Le succès de la soumission (`success`)
 * - La présence d'un questionnaire existant (`hasQuestionary`)
 */
export const useQuestionaryStore = create<QuestionaryState>((set, /*get*/) => ({
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Indique si le dernier envoi a été un succès */
    success: false,
    /** Indique si l'utilisateur possède déjà un questionnaire */
    hasQuestionary: null,

    /**
     * Vérifie si un utilisateur a déjà un questionnaire enregistré.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     *
     * @example
     * ```ts
     * const questionaryStore = useQuestionaryStore.getState();
     * await questionaryStore.checkQuestionary("user_123");
     * console.log(questionaryStore.hasQuestionary);
     * ```
     */
    checkQuestionary: async (userId: string) => {
        set({ loading: true, error: null });

        try {
            const lastId = await questionaryService.getLastQuestionaryId(userId);
            set({ hasQuestionary: lastId !== null, loading: false });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Erreur lors de la vérification du questionnaire";
            set({ hasQuestionary: false, loading: false, error: message });
        }
    },

    /**
     * Soumet les réponses d'un utilisateur pour un questionnaire.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     * @param answers - Les réponses du questionnaire
     *
     * @example
     * ```ts
     * const questionaryStore = useQuestionaryStore.getState();
     * await questionaryStore.submitQuestionary("user_123", { q1: "Réponse 1" });
     * console.log(questionaryStore.success);
     * ```
     */
    submitQuestionary: async (userId: string, answers: QuestionaryAnswers) => {
        set({ loading: true, error: null, success: false });

        try {
            await questionaryService.submitQuestionary(userId, answers);
            set({ loading: false, success: true, hasQuestionary: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : "Erreur lors de l'envoi du questionnaire";
            set({ loading: false, error: message, success: false });
        }
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () =>
        set({ loading: false, error: null, success: false, hasQuestionary: null }),

    /**
     * Réinitialise uniquement le flag success
     */
    resetSuccess: () => set({ success: false }),
}));
