import { create } from 'zustand';
import {fetchBoardStat} from '../api/AdminStatApi.ts'
import type {DashboardStats} from "@/domain/interfaces/AdminInterfaces.ts";
// ============================================
// TYPES & INTERFACES
// ============================================


// ============================================
// STORE STATE
// ============================================

interface StatAdminState {
    // Données principales
    dashboardStats: DashboardStats | null;
    // États de chargement
    isLoading: boolean;
    // Erreurs
    error: string | null;
    // Actions
    fetchDashboardSummary: () => void;


    resetStore: () => void;
}

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
    dashboardStats: null,
    isLoading: false,
    error: null,
};

// ============================================
// STORE
// ============================================

export const useStatAdminStore = create<StatAdminState>((set) => ({
    ...initialState,

    // Récupérer toutes les stats
    fetchDashboardSummary: async () => {
        set ({isLoading: true, error: null});
        try {
            const data: DashboardStats = await fetchBoardStat();
            // CORRECTION ICI : Utilisez console.log avec une virgule, pas +
            console.log('📊 Données reçues dans le store:', data);
            console.log('📄 Structure JSON:', JSON.stringify(data, null, 2));
            // Vérifiez si data.users existe
            if (data?.users) {
                console.log('✅ Users reçus:', data.users);
                console.log('👥 Total users:', data.users.total);
            }

           set({dashboardStats: data, isLoading: false, error: null});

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

// ============================================
// SELECTORS (optionnel mais recommandé)
// ============================================

// Sélecteurs pour optimiser les re-renders

// ============================================
// SELECTORS EXPORTÉS
// ============================================

// Selector pour les données principales
export const useDashboardStats = () =>
    useStatAdminStore(state => state.dashboardStats);

// Selector pour le loading
export const useIsLoading = () =>
    useStatAdminStore(state => state.isLoading);

// Selector pour les erreurs
export const useError = () =>
    useStatAdminStore(state => state.error);

// Selector pour les actions
export const useFetchDashboardSummary = () =>
    useStatAdminStore(state => state.fetchDashboardSummary);

export const useResetStore = () =>
    useStatAdminStore(state => state.resetStore);

// Selectors calculés (dérivés)
export const useTotalUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.total || 0);

export const useActiveTodaylUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.activeToday || 0);
export const useNewThisMonthlUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.newThisMonth || 0);
export const useActiveThisMonthUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.activeThisMonth || 0);
export const useActivelUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.active || 0);
export const useInactiveUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.inactive || 0);

export const useNeweUsers = () =>
    useStatAdminStore(state => state.dashboardStats?.users.newUsers || 0);

export const useChallenges = () =>
    useStatAdminStore(state => state.dashboardStats?.challenges || []);

export const useUsersByMonth = () =>
    useStatAdminStore(state => state.dashboardStats?.usersByMonth || []);

export const useLastUpdated = () =>
    useStatAdminStore(state => state.dashboardStats?.lastUpdated || "");