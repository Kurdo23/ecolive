import { create } from "zustand";
import type { ValidateQuestionaryState } from "@/domain/interfaces/ValidateQuestionaryState.ts";
import { validateQuestionary } from "@/api/validateQuestionaryService.ts";

/**
 * Zustand store pour gérer la validation d'un questionnaire.
 *
 * Ce store gère :
 * - L'état de validation en cours (`validating`)
 * - Les erreurs éventuelles (`error`)
 * - Le succès de la validation (`success`)
 */
export const useValidateQuestionaryStore = create<ValidateQuestionaryState>((set) => ({
    /** Indique si la validation est en cours */
    validating: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Indique si la validation a réussi */
    success: false,

    /**
     * Valide un questionnaire en utilisant le service `validateQuestionaryService`.
     *
     * @param questionaryId - L'identifiant du questionnaire à valider
     *
     * @example
     * ```ts
     * const validateStore = useValidateQuestionaryStore.getState();
     * await validateStore.validateQuestionary(123);
     * console.log(validateStore.success);
     * ```
     */
    validateQuestionary: async (questionaryId: number) => {
        set({ validating: true, error: null, success: false });

        try {
            await validateQuestionary(questionaryId);
            set({ validating: false, success: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message, validating: false, success: false });
        }
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ validating: false, error: null, success: false }),
}));
