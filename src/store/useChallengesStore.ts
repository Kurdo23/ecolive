import { create } from 'zustand';
import {
    fetchChallenges as apiFetchChallenges,
    fetchChallengeById as apiFetchChallengeById,
    createChallenge as apiCreateChallenge,
    updateChallenge as apiUpdateChallenge,
    deleteChallenge as apiDeleteChallenge,
    validateChallenge as apiValidateChallenge,
    fetchLeaderboard as apiFetchLeaderboard,
} from "@/api/challenges";
import type { Challenge } from "@/domain/interfaces/Challenge";
import type { ChallengeWithStats } from "@/domain/interfaces/ChallengeWithStats";
import type { ChallengeLeaderboardEntry } from "@/domain/interfaces/ChallengeLeaderboardEntry";
import type { CreateChallengePayload } from "@/domain/types/CreateChallengePayload";
import type { UpdateChallengePayload } from "@/domain/types/UpdateChallengePayload";

interface ChallengesState {
    // Données
    challenges: ChallengeWithStats[];
    currentChallenge: ChallengeWithStats | null;
    leaderboard: ChallengeLeaderboardEntry[];
    currentFilter: 'all' | 'active' | 'upcoming' | 'completed';

    // États de chargement
    isLoadingList: boolean;
    isLoadingDetails: boolean;
    isLoadingLeaderboard: boolean;
    isLoadingAction: boolean;

    // Erreurs
    listError: string | null;
    detailsError: string | null;
    leaderboardError: string | null;
    actionError: string | null;

    // Actions - CRUD défis
    fetchChallenges: (idGroup: number) => Promise<void>;
    fetchChallengeById: (idChallenge: number) => Promise<void>;
    createChallenge: (payload: CreateChallengePayload) => Promise<Challenge>;
    updateChallenge: (idChallenge: number, payload: UpdateChallengePayload) => Promise<Challenge>;
    deleteChallenge: (idChallenge: number) => Promise<void>;

    // Actions - Participation
    validateChallenge: (idChallenge: number, note?: string) => Promise<void>;

    // Actions - Leaderboard
    fetchLeaderboard: (idGroup: number) => Promise<void>;

    // Filtrage
    setFilter: (filter: 'all' | 'active' | 'upcoming' | 'completed') => void;

    // Utilitaires
    clearErrors: () => void;
    resetStore: () => void;
}

const initialState = {
    challenges: [],
    currentChallenge: null,
    leaderboard: [],
    currentFilter: 'all' as const,
    isLoadingList: false,
    isLoadingDetails: false,
    isLoadingLeaderboard: false,
    isLoadingAction: false,
    listError: null,
    detailsError: null,
    leaderboardError: null,
    actionError: null,
};

export const useChallengesStore = create<ChallengesState>((set, get) => ({
    ...initialState,

    // Récupérer la liste des défis d'un groupe
    fetchChallenges: async (idGroup: number) => {
        set({ isLoadingList: true, listError: null });
        try {
            const data = await apiFetchChallenges(idGroup);
            set({ challenges: data, isLoadingList: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement des défis";
            console.error(error);
            set({ listError: message, isLoadingList: false });
        }
    },

    // Récupérer les détails d'un défi
    fetchChallengeById: async (idChallenge: number) => {
        set({ isLoadingDetails: true, detailsError: null });
        try {
            const data = await apiFetchChallengeById(idChallenge);
            set({ currentChallenge: data, isLoadingDetails: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement du défi";
            console.error(error);
            set({ detailsError: message, isLoadingDetails: false });
        }
    },

    // Créer un nouveau défi
    createChallenge: async (payload: CreateChallengePayload) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            const newChallenge = await apiCreateChallenge(payload);

            // Rafraîchir la liste après création
            await get().fetchChallenges(payload.idGroup);

            set({ isLoadingAction: false });
            return newChallenge;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la création du défi";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Modifier un défi
    updateChallenge: async (idChallenge: number, payload: UpdateChallengePayload) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            const updatedChallenge = await apiUpdateChallenge(idChallenge, payload);

            // Mettre à jour dans la liste locale
            set((state) => ({
                challenges: state.challenges.map((c) =>
                    c.idChallenge === idChallenge
                        ? { ...c, ...updatedChallenge }
                        : c
                ),
                currentChallenge:
                    state.currentChallenge?.idChallenge === idChallenge
                        ? { ...state.currentChallenge, ...updatedChallenge }
                        : state.currentChallenge,
                isLoadingAction: false,
            }));

            return updatedChallenge;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la modification du défi";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Supprimer un défi (soft delete)
    deleteChallenge: async (idChallenge: number) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiDeleteChallenge(idChallenge);

            // Retirer de la liste locale
            set((state) => ({
                challenges: state.challenges.filter((c) => c.idChallenge !== idChallenge),
                currentChallenge:
                    state.currentChallenge?.idChallenge === idChallenge
                        ? null
                        : state.currentChallenge,
                isLoadingAction: false,
            }));
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la suppression du défi";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Valider un défi
    validateChallenge: async (idChallenge: number, note?: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiValidateChallenge(idChallenge, note);

            // Rafraîchir les détails pour obtenir les stats à jour
            await get().fetchChallengeById(idChallenge);

            set({ isLoadingAction: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la validation du défi";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Récupérer le classement
    fetchLeaderboard: async (idGroup: number) => {
        set({ isLoadingLeaderboard: true, leaderboardError: null });
        try {
            const data = await apiFetchLeaderboard(idGroup);
            set({ leaderboard: data, isLoadingLeaderboard: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement du classement";
            console.error(error);
            set({ leaderboardError: message, isLoadingLeaderboard: false });
        }
    },

    // Filtrer les défis
    setFilter: (filter: 'all' | 'active' | 'upcoming' | 'completed') => {
        set({ currentFilter: filter });
    },

    // Réinitialiser les erreurs
    clearErrors: () => {
        set({
            listError: null,
            detailsError: null,
            leaderboardError: null,
            actionError: null,
        });
    },

    // Réinitialiser le store
    resetStore: () => {
        set(initialState);
    },
}));
