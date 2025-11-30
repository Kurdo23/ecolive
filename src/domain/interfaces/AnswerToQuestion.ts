import type {Question} from "@/domain/types/Question.ts";
import type {Category} from "@/domain/interfaces/Category.ts";

/**
 * Structure de la réponse de l'API pour les questions et les catégories.
 */
export interface AnswerToQuestion {
    /** Liste des questions récupérées depuis Supabase */
    questions: Question[];
    /** Liste des catégories associées aux questions */
    categories: Category[];
}