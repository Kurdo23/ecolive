import { create } from 'zustand';
import {
    fetchPendingRequests as apiFetchPendingRequests,
    approveMember as apiApproveMember,
    rejectMember as apiRejectMember,
    kickMember as apiKickMember,
    toggleModerator as apiToggleModerator,
    searchUsers as apiSearchUsers,
    inviteUserToGroup as apiInviteUser,
} from "@/api/moderation";
import type { ModerationState } from "@/domain/interfaces/ModerationState.ts";

const initialState = {
    pendingRequests: [],
    searchResults: [],
    currentGroupId: null,
    isLoadingRequests: false,
    isLoadingSearch: false,
    isLoadingAction: false,
    requestsError: null,
    searchError: null,
    actionError: null,
};

export const useModerationStore = create<ModerationState>((set) => ({
    ...initialState,

    // Récupérer les demandes d'adhésion en attente
    fetchPendingRequests: async (idGroup: number) => {
        console.log("🔍 [useModerationStore] fetchPendingRequests appelé avec idGroup:", idGroup);
        set({ isLoadingRequests: true, requestsError: null, currentGroupId: idGroup });
        try {
            console.log("🔍 [useModerationStore] Appel de apiFetchPendingRequests...");
            const data = await apiFetchPendingRequests(idGroup);
            console.log("✅ [useModerationStore] Données reçues:", data);
            set({ pendingRequests: data, isLoadingRequests: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement des demandes";
            console.error("❌ [useModerationStore] Erreur:", error);
            set({ requestsError: message, isLoadingRequests: false });
        }
    },

    // Approuver un membre
    approveMember: async (idGroup: number, userId: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiApproveMember(idGroup, userId);
            // Retirer la demande de la liste après approbation
            set((state) => ({
                pendingRequests: state.pendingRequests.filter(
                    (req) => req.idUser !== userId
                ),
                isLoadingAction: false,
            }));
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de l'approbation";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Rejeter un membre
    rejectMember: async (idGroup: number, userId: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiRejectMember(idGroup, userId);
            // Retirer la demande de la liste après rejet
            set((state) => ({
                pendingRequests: state.pendingRequests.filter(
                    (req) => req.idUser !== userId
                ),
                isLoadingAction: false,
            }));
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du rejet";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Expulser un membre
    kickMember: async (idGroup: number, userId: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiKickMember(idGroup, userId);
            set({ isLoadingAction: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de l'expulsion";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Changer le statut de modérateur
    toggleModerator: async (idGroup: number, userId: string, isModerator: boolean) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiToggleModerator(idGroup, userId, isModerator);
            set({ isLoadingAction: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du changement de rôle";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Rechercher des utilisateurs
    searchUsers: async (idGroup: number, query: string) => {
        set({ isLoadingSearch: true, searchError: null });
        try {
            const results = await apiSearchUsers(idGroup, query);
            set({ searchResults: results, isLoadingSearch: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur lors de la recherche";
            console.error(error);
            set({ searchError: message, isLoadingSearch: false });
        }
    },

    // Inviter un utilisateur
    inviteUser: async (idGroup: number, userId: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiInviteUser(idGroup, userId);
            // Retirer l'utilisateur des résultats de recherche
            set((state) => ({
                searchResults: state.searchResults.filter(u => u.idUser !== userId),
                isLoadingAction: false,
            }));
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur lors de l'invitation";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Vider les résultats de recherche
    clearSearchResults: () => {
        set({ searchResults: [] });
    },

    // Réinitialiser les erreurs
    clearErrors: () => {
        set({ requestsError: null, searchError: null, actionError: null });
    },

    // Réinitialiser le store
    resetStore: () => {
        set(initialState);
    },
}));
