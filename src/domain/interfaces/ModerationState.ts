import type { PendingRequest } from "@/domain/types/PendingRequest";

/**
 * Interface pour le store Zustand de gestion de la modération des groupes
 */
export interface ModerationState {
    // Données principales
    pendingRequests: PendingRequest[];
    currentGroupId: number | null;

    // États de chargement
    isLoadingRequests: boolean;
    isLoadingAction: boolean;

    // Erreurs
    requestsError: string | null;
    actionError: string | null;

    // Actions
    fetchPendingRequests: (idGroup: number) => Promise<void>;
    approveMember: (idGroup: number, userId: string) => Promise<void>;
    rejectMember: (idGroup: number, userId: string) => Promise<void>;
    kickMember: (idGroup: number, userId: string) => Promise<void>;
    toggleModerator: (idGroup: number, userId: string, isModerator: boolean) => Promise<void>;

    // Utilitaires
    clearErrors: () => void;
    resetStore: () => void;
}
