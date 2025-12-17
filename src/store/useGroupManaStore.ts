import { create } from 'zustand';
import type {GroupProfile, GroupStats, PaginationData} from "@/domain/interfaces/GroupAdminInterface.ts";
import {fetchGroupSummary} from "@/api/GroupManaApi.ts";

// ============================================
// TYPES & INTERFACES
// ============================================


// ============================================
// STORE STATE
// ============================================

interface GroupMana {
    // Données principales
    groupProfiles: GroupProfile[];
    stats: GroupStats | null;
    pagination: PaginationData | null;
    // États de chargement
    isLoading: boolean;
    // Erreurs
    error: string | null;
    // Actions
    fetchGroupSummary: (page?: number, searchTerm?: string) => void;

    resetStore: () => void;
}

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
    groupProfiles: [],
    stats: null,
    pagination: null,
    isLoading: false,
    error: null,
};

// ============================================
// STORE
// ============================================

export const useGroupManaStore = create<GroupMana>((set,get) => ({
    ...initialState,

    // Récupérer toutes les stats
    fetchGroupSummary: async (page = 1, searchTearm = '') => {
        const currentState = get();
        const isFirstPage = page === 1;
        set ({isLoading: true, error: null,
        groupProfiles: isFirstPage? []: currentState.groupProfiles});
        try {
            const data = await fetchGroupSummary(page, 20, searchTearm);
            // CORRECTION ICI : Utilisez console.log avec une virgule, pas +
            console.log('📊 Données reçues dans le store:', data);
            console.log('📄 Structure JSON:', JSON.stringify(data, null, 2));
            console.log("Les groupes: ", data.summary.groups);
            console.log("Les stats: ", data.summary.stats);
            console.log("La pagination: ", data.summary.pagination);


            set((state) => ({
                groupProfiles: isFirstPage?  data.summary.groups : [...state.groupProfiles, ...data.summary.groups],
                    stats: data.summary.stats,
                    pagination: data.summary.pagination,
                    isLoading: false,
                    error: null}));

        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Erreur inconnue',
                isLoading: false,
            });
        }
    },

    // Réinitialiser le store
    resetStore: () => {
        set(initialState);
    },
}));

