import { create } from "zustand";
import type { UserAdvice, UserAdvicesResponse } from "@/api/userAdvicesService";
import * as userAdvicesService from "@/api/userAdvicesService";

/**
 * Interface définissant l'état du store des conseils utilisateur
 */
export interface UserAdvicesState {
    /** Liste des conseils de l'utilisateur */
    advices: UserAdvice[];
    /** Nombre total de conseils */
    total: number;
    /** Nombre de conseils encodés */
    encodedCount: number;
    /** Nombre de conseils à choix multiples */
    multipleChoiceCount: number;
    /** Indique si le store est en cours de chargement */
    loading: boolean;
    /** Message d'erreur en cas de problème */
    error: string | null;

    /**
     * Récupère les conseils d'un utilisateur depuis le service
     * @param userId - L'identifiant unique de l'utilisateur
     */
    fetchAdvices: (userId: string) => Promise<void>;

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => void;
}

/**
 * Zustand store pour gérer les conseils d'un utilisateur.
 *
 * Ce store gère :
 * - Les conseils (`advices`)
 * - Les statistiques (total, encodedCount, multipleChoiceCount)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 */
export const useUserAdvicesStore = create<UserAdvicesState>((set) => ({
    /** Liste des conseils de l'utilisateur */
    advices: [],
    /** Nombre total de conseils */
    total: 0,
    /** Nombre de conseils encodés */
    encodedCount: 0,
    /** Nombre de conseils à choix multiples */
    multipleChoiceCount: 0,
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,

    /**
     * Récupère les conseils d'un utilisateur depuis le service `userAdvicesService`.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     *
     * @example
     * ```ts
     * const advicesStore = useUserAdvicesStore.getState();
     * await advicesStore.fetchAdvices("user_123");
     * console.log(advicesStore.advices);
     * console.log(`Total: ${advicesStore.total}`);
     * ```
     */
    fetchAdvices: async (userId: string) => {
        set({
            loading: true,
            error: null,
            advices: [],
            total: 0,
            encodedCount: 0,
            multipleChoiceCount: 0
        });

        try {
            const data: UserAdvicesResponse = await userAdvicesService.getUserAdvices(userId);
            set({
                advices: data.advices,
                total: data.total,
                encodedCount: data.encodedCount,
                multipleChoiceCount: data.multipleChoiceCount,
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
        advices: [],
        total: 0,
        encodedCount: 0,
        multipleChoiceCount: 0,
        loading: false,
        error: null
    }),
}));