import type { PendingRequest } from "@/domain/types/PendingRequest";
import type { UserSearchResult } from "@/domain/types/UserSearchResult";

/**
 * Interface pour le store Zustand de gestion de la modération des groupes
 */
export interface ModerationState {
    // Données principales
    pendingRequests: PendingRequest[];
    searchResults: UserSearchResult[];
    currentGroupId: number | null;

    // États de chargement
    isLoadingRequests: boolean;
    isLoadingSearch: boolean;
    isLoadingAction: boolean;

    // Erreurs
    requestsError: string | null;
    searchError: string | null;
    actionError: string | null;

    // Actions
    fetchPendingRequests: (idGroup: number) => Promise<void>;
    approveMember: (idGroup: number, userId: string) => Promise<void>;
    rejectMember: (idGroup: number, userId: string) => Promise<void>;
    kickMember: (idGroup: number, userId: string) => Promise<void>;
    toggleModerator: (idGroup: number, userId: string, isModerator: boolean) => Promise<void>;
    searchUsers: (idGroup: number, query: string) => Promise<void>;
    inviteUser: (idGroup: number, userId: string) => Promise<void>;

    // Utilitaires
    clearSearchResults: () => void;
    clearErrors: () => void;
    resetStore: () => void;
}
