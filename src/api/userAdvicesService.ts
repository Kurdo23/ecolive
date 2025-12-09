import { supabase } from "@/api/supabaseClient.ts";
import type {EncodedAdvice} from "@/domain/interfaces/EncodedAdvice.ts";
import type {MultipleChoiceAdvice} from "@/domain/interfaces/MultipleChoiceAdvice.ts";

/**
 * Type union pour tous les types de conseils
 */
export type UserAdvice = EncodedAdvice | MultipleChoiceAdvice;

/**
 * Interface pour la réponse de l'edge function
 */
export interface UserAdvicesResponse {
    advices: UserAdvice[];
    total: number;
    encodedCount: number;
    multipleChoiceCount: number;
}

/**
 * Récupère tous les conseils d'un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getUserAdvices` via Edge Function
 * en lui passant l'ID de l'utilisateur. Elle renvoie un objet contenant tous les
 * conseils de l'utilisateur (encodés et à choix multiples), triés par date de création.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir les conseils.
 * @returns Un objet `UserAdvicesResponse` contenant les conseils et les statistiques.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const result = await getUserAdvices("user_123");
 * console.log(`Total de conseils: ${result.total}`);
 * console.log(`Conseils encodés: ${result.encodedCount}`);
 * console.log(`Conseils à choix multiples: ${result.multipleChoiceCount}`);
 * result.advices.forEach(advice => {
 *   console.log(`${advice.name}: ${advice.content}`);
 * });
 * ```
 */
export async function getUserAdvices(userId: string): Promise<UserAdvicesResponse> {
    const { data, error } = await supabase.functions.invoke<UserAdvicesResponse>("getUserAdvices", {
        body: { userId },
    });

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}