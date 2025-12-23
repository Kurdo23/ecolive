import { create } from "zustand";
import type { ChallengeAdmin } from "@/domain/interfaces/ChallengeAdmin.ts";
import { ChallengeApi } from "@/api/challengeAdminService.ts";

/**
 * Store zustand pour la gestion des défis GLOBAUX pour l'administrateur
 */
interface ChallengeState {
    challenges: ChallengeAdmin[];
    isLoading: boolean;
    error: string | null;

    fetchChallenges: () => Promise<ChallengeAdmin[]>;
    fetchChallengeById: (idChallenge: number) => Promise<ChallengeAdmin | null>;
    addChallenge: (challenge: ChallengeAdmin) => Promise<ChallengeAdmin | null>;
    updateChallenge: (idChallenge: number, newChallenge: ChallengeAdmin) => Promise<boolean>;
    deleteChallenge: (idChallenge: number) => Promise<boolean>;
}

export const useChallengeStore = create<ChallengeState>((set) => ({
    challenges: [],
    isLoading: false,
    error: null,

    /**
     * Récupère tous les défis globaux de l'application
     */
    fetchChallenges: async () => {
        set({ isLoading: true, error: null });
        try {
            const challenges = await ChallengeApi.fetchChallenges();
            set({ challenges, isLoading: false });
            return challenges;
        } catch (e) {
            console.error("Erreur fetchChallenges:", e);
            set({
                isLoading: false,
                error: "Impossible de charger les défis",
            });
            return [];
        }
    },


    /**
     * Récupère un défi global spécifique
     *
     * @param idChallenge l'id du challenge désiré
     */
    fetchChallengeById: async (idChallenge) => {
        set({ isLoading: true, error: null });
        try {
            const challenge = await ChallengeApi.fetchChallengeById(idChallenge);
            set({ isLoading: false });

            return challenge;
        } catch (e) {
            console.error("Erreur fetchChallengeById:", e);
            set({
                isLoading: false,
                error: "Impossible de charger le défi",
            });
            return null;
        }
    },

    /**
     * Permet d'ajouter un nouveau défis en BD
     *
     * @param challenge le défi à ajouter en BD
     */
    addChallenge: async (challenge) => {
        set({ isLoading: true, error: null });

        const createdChallenge = await ChallengeApi.addChallenge(challenge);

        if (!createdChallenge) {
            set({
                isLoading: false,
                error: "Erreur lors de la création du défi",
            });
            return null;
        }

        set((state) => ({
            challenges: [createdChallenge, ...state.challenges],
            isLoading: false,
        }));

        return createdChallenge;
    },


    /**
     * Méthode permettant l'update d'un défi en BD
     *
     * @param idChallenge l'id d'un défi à modifier
     * @param newChallenge le nouveau défi qui va remplacer l'état du précédent
     */
    updateChallenge: async (idChallenge, newChallenge) => {
        set({ isLoading: true, error: null });

        const updatedChallenge = await ChallengeApi.updateChallenge(idChallenge, newChallenge);

        if (!updatedChallenge) {
            set({
                isLoading: false,
                error: "Erreur lors de la mise à jour du défi",
            });
            return false;
        }

        // Mise à jour locale (pas de refetch)
        set((state) => ({
            challenges: state.challenges.map((c) =>
                c.idChallenge === idChallenge ? { ...c, ...newChallenge } : c
            ),
            isLoading: false,
        }));

        return true;
    },

    /**
     * Permet la suppression d'un défi en BD
     *
     * @param idChallenge l'id du défi à supprimer
     */
    deleteChallenge: async (idChallenge) => {
        set({ isLoading: true, error: null });

        const success = await ChallengeApi.deleteChallenge(idChallenge);

        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors de la suppression du défi",
            });
            return false;
        }

        // Mise à jour locale (pas de refetch)
        set((state) => ({
            challenges: state.challenges.filter(
                (c) => c.idChallenge !== idChallenge
            ),
            isLoading: false,
        }));

        return true;
    },


}));
