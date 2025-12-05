import { supabase } from "@/api/supabaseClient.ts";
import type {AnswerToQuestion} from "@/domain/interfaces/AnswerToQuestion.ts";

/**
 * Récupère la liste des questions et des catégories depuis Supabase.
 *
 * Cette fonction appelle la fonction Supabase `getQuestions` via RPC
 * et renvoie toutes les questions ainsi que leurs catégories associées.
 *
 * @returns Un objet `QuestionResponse` contenant :
 * - `questions` : un tableau d'objets `Question`
 * - `categories` : un tableau d'objets `Category`
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const { questions, categories } = await getQuestions();
 * console.log(questions);
 * console.log(categories);
 * ```
 */
export async function getQuestions(): Promise<AnswerToQuestion> {
    const { data, error } = await supabase.functions.invoke<AnswerToQuestion>("getQuestions");

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
