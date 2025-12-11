import { create } from "zustand";
import * as lastQuestionaryService from "@/api/lastQuestionaryService";

/**
 * Interface définissant l'état du store du dernier questionnaire
 */
export interface LastQuestionaryState {
    /** ID du dernier questionnaire */
    questionaryId: number | null;
    /** Date d'envoi du dernier questionnaire */
    dateSended: string | null;
    /** Indique si le store est en cours de chargement */
    loading: boolean;
    /** Message d'erreur en cas de problème */
    error: string | null;

    /**
     * Récupère l'ID du dernier questionnaire d'un utilisateur
     * @param userId - L'identifiant unique de l'utilisateur
     */
    fetchLastQuestionaryId: (userId: string) => Promise<void>;

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => void;
}

/**
 * Zustand store pour gérer le dernier questionnaire d'un utilisateur.
 *
 * Ce store gère :
 * - L'ID du dernier questionnaire (`questionaryId`)
 * - La date d'envoi (`dateSended`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 */
export const useLastQuestionaryStore = create<LastQuestionaryState>((set) => ({
    /** ID du dernier questionnaire */
    questionaryId: null,
    /** Date d'envoi du dernier questionnaire */
    dateSended: null,
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,

    /**
     * Récupère l'ID du dernier questionnaire d'un utilisateur depuis le service.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     *
     * @example
     * ```ts
     * const store = useLastQuestionaryStore.getState();
     * await store.fetchLastQuestionaryId("user_123");
     * console.log(store.questionaryId);
     * ```
     */
    fetchLastQuestionaryId: async (userId: string) => {
        set({
            loading: true,
            error: null,
            questionaryId: null,
            dateSended: null
        });

        try {
            const data = await lastQuestionaryService.getLastQuestionaryId(userId);
            set({
                questionaryId: data.idQuestionary,
                dateSended: data.dateSended || null,
                loading: false
            });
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
    reset: () => set({
        questionaryId: null,
        dateSended: null,
        loading: false,
        error: null
    }),
}));