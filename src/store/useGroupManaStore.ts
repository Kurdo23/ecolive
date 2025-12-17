import { create } from 'zustand';
import type {GroupProfile, GroupStats, PaginationData} from "@/domain/interfaces/GroupAdminInterface.ts";
import {deleteGroup, fetchGroupDetail, fetchGroupSummary, softDeleteGroup} from "@/api/GroupManaApi.ts";

// ============================================
// TYPES & INTERFACES
// ============================================


// ============================================
// STORE STATE
// ============================================


interface AdminUser {
    idUser: string;
    username: string;
    email: string;
    avatar?: string;
}

interface GroupDetailedProfile extends GroupProfile {
    memberCount: number;
    adminUsers: AdminUser[];
    lastActivity: string | null;
}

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
    fetchGroupDetail: (idGroup: number) => Promise<GroupDetailedProfile>;
    softDeleteGroup: (idGroup: number) => Promise<void>;
    deleteGroup: (idGroup: number) => Promise<void>;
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
        set({
            isLoading: true, error: null,
            groupProfiles: isFirstPage ? [] : currentState.groupProfiles
        });
        try {
            const data = await fetchGroupSummary(page, 20, searchTearm);

            set((state) => ({
                groupProfiles: isFirstPage ? data.summary.groups : [...state.groupProfiles, ...data.summary.groups],
                stats: data.summary.stats,
                pagination: data.summary.pagination,
                isLoading: false,
                error: null
            }));

        } catch (error) {
            set({
                error: error instanceof Error ? error.message : 'Erreur inconnue',
                isLoading: false,
            });
        }
    },
    fetchGroupDetail: async (idGroup: number) => {
        try {
            const group = await fetchGroupDetail(idGroup);
            return group;
        } catch (error) {
            console.error('Erreur lors du chargement des détails:', error);
            set({
                error: error instanceof Error ? error.message : 'Erreur lors du chargement',
            });
            throw error;
        }
    },

    softDeleteGroup: async (idGroup: number) => {
        set({ isLoading: true, error: null });

        try {
            await softDeleteGroup(idGroup);

            set((state) => ({
                groupProfiles: state.groupProfiles.map(g =>
                    g.idGroup === idGroup ? { ...g, isSoftDelete: !g.isSoftDelete } : g
                ),
                isLoading: false,
                error: null,
            }));

        } catch (error) {
            console.error('Erreur lors de la mise à jour du statut:', error);
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Erreur lors de la mise à jour',
            });
            throw error;
        }
    },

    /**
     * Supprime définitivement un groupe
     */
    deleteGroup: async (idGroup: number) => {
        set({ isLoading: true, error: null });

        try {
            await deleteGroup(idGroup);

            set((state) => ({
                groupProfiles: state.groupProfiles.filter(g => g.idGroup !== idGroup),
                isLoading: false,
                error: null,
            }));

        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            set({
                isLoading: false,
                error: error instanceof Error ? error.message : 'Erreur lors de la suppression',
            });
            throw error;
        }
    },
    /**
     * Réinitialise le store
     */
    resetStore: () => {
        set({
            groupProfiles: [],
            stats: null,
            pagination: null,
            isLoading: false,
            error: null,
        });
    },
}));
