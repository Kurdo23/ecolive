import { create } from "zustand";
import type { QuestionStore } from "@/domain/interfaces/QuestionStore.ts";
import { getQuestions, getLastAnswers } from "@/api/questionService.ts";
import type { Question } from "@/domain/types/Question.ts";
import type { Category } from "@/domain/interfaces/Category.ts";

/**
 * Interface étendue pour inclure les dernières réponses
 */
interface ExtendedQuestionStore extends QuestionStore {
    /** Dernières réponses de l'utilisateur */
    lastAnswers: Record<number, { value: string | number; isMultipleChoice: boolean }>;
    /** Indique si les dernières réponses sont en cours de chargement */
    loadingLastAnswers: boolean;
    /** Récupère les dernières réponses d'un utilisateur */
    fetchLastAnswers: (userId: string) => Promise<void>;
}

/**
 * Zustand store pour gérer les questions, catégories et dernières réponses.
 *
 * Ce store gère :
 * - La liste des questions (`questions`)
 * - La liste des catégories (`categories`)
 * - Les dernières réponses de l'utilisateur (`lastAnswers`)
 * - L'état de chargement (`loading`, `loadingLastAnswers`)
 * - Les erreurs éventuelles (`error`)
 */
export const useQuestionStore = create<ExtendedQuestionStore>((set) => ({
    /** Liste des questions */
    questions: [] as Question[],
    /** Liste des catégories */
    categories: [] as Category[],
    /** Dernières réponses de l'utilisateur */
    lastAnswers: {},
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Indique si les dernières réponses sont en cours de chargement */
    loadingLastAnswers: false,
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
     * Récupère les dernières réponses validées d'un utilisateur.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     *
     * @example
     * ```ts
     * const questionStore = useQuestionStore.getState();
     * await questionStore.fetchLastAnswers("user-uuid");
     * console.log(questionStore.lastAnswers);
     * ```
     */
    fetchLastAnswers: async (userId: string) => {
        set({ loadingLastAnswers: true });

        try {
            const answers = await getLastAnswers(userId);
            set({
                lastAnswers: answers,
                loadingLastAnswers: false,
            });
        } catch (err: unknown) {
            console.error("Erreur lors de la récupération des dernières réponses:", err);
            set({
                lastAnswers: {},
                loadingLastAnswers: false,
            });
        }
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({
        questions: [],
        categories: [],
        lastAnswers: {},
        loading: false,
        loadingLastAnswers: false,
        error: null
    }),
}));