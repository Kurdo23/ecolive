import { create } from 'zustand';
import {
    createGroup as apiCreateGroup,
    fetchGroupById,
    fetchGroups,
    joinGroup as apiJoinGroup,
    leaveGroup as apiLeaveGroup,
} from "@/api/groups";
import type { GroupsState } from "@/domain/interfaces/GroupsState.ts";
import type { CreateGroupPayload } from "@/domain/types/CreateGroupPayload.ts";

const initialState = {
    groups: [],
    currentGroup: null,
    isLoadingList: false,
    isLoadingDetails: false,
    isLoadingAction: false,
    listError: null,
    detailsError: null,
    actionError: null,
};

export const useGroupsStore = create<GroupsState>((set) => ({
    ...initialState,

    // Récupérer la liste des groupes
    fetchGroups: async () => {
        set({ isLoadingList: true, listError: null });
        try {
            const data = await fetchGroups();
            set({ groups: data, isLoadingList: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement des communautés";
            console.error(error);
            set({ listError: message, isLoadingList: false });
        }
    },

    // Récupérer les détails d'un groupe
    fetchGroupById: async (idGroup: number) => {
        set({ isLoadingDetails: true, detailsError: null });
        try {
            const data = await fetchGroupById(idGroup);
            set({ currentGroup: data, isLoadingDetails: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors du chargement de la communauté";
            console.error(error);
            set({ detailsError: message, isLoadingDetails: false });
        }
    },

    // Créer un nouveau groupe
    createGroup: async (payload: CreateGroupPayload) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            const newGroup = await apiCreateGroup(payload);
            set({ isLoadingAction: false });
            return newGroup;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la création de la communauté";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Rejoindre un groupe
    joinGroup: async (idGroup: number) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            const status = await apiJoinGroup(idGroup);
            set({ isLoadingAction: false });
            return status;
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la demande d'adhésion";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Quitter un groupe
    leaveGroup: async (idGroup: number, newModeratorId?: string) => {
        set({ isLoadingAction: true, actionError: null });
        try {
            await apiLeaveGroup(idGroup, newModeratorId);
            set({ isLoadingAction: false });
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : "Erreur inconnue lors de la sortie de la communauté";
            console.error(error);
            set({ actionError: message, isLoadingAction: false });
            throw error;
        }
    },

    // Réinitialiser les erreurs
    clearErrors: () => {
        set({ listError: null, detailsError: null, actionError: null });
    },

    // Réinitialiser le store
    resetStore: () => {
        set(initialState);
    },
}));
