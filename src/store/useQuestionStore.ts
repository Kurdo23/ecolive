import { create } from "zustand";
import type { QuestionStore } from "@/domain/interfaces/QuestionStore.ts";
import { getQuestions } from "@/api/questionService.ts";
import type { Question } from "@/domain/types/Question.ts";
import type { Category } from "@/domain/interfaces/Category.ts";

/**
 * Zustand store pour gérer les questions et catégories.
 *
 * Ce store gère :
 * - La liste des questions (`questions`)
 * - La liste des catégories (`categories`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 */
export const useQuestionStore = create<QuestionStore>((set) => ({
    /** Liste des questions */
    questions: [] as Question[],
    /** Liste des catégories */
    categories: [] as Category[],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,

    /**
     * Récupère les questions et catégories depuis le service `questionService`.
     *
     * @example
     * ```ts
     * const questionStore = useQuestionStore.getState();
     * await questionStore.fetchQuestions();
     * console.log(questionStore.questions, questionStore.categories);
     * ```
     */
    fetchQuestions: async () => {
        set({ loading: true, error: null });

        try {
            const result = await getQuestions();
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

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ questions: [], categories: [], loading: false, error: null }),
}));
