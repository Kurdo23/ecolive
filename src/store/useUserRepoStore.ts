import { create } from "zustand";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import type { Group } from "@/domain/interfaces/Group.ts";
import { UserApi } from "@/api/userService.ts";
import { analyzeUserContent } from "@/api/contentAnalysis.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

/**
 * Flag global pour éviter les analyses multiples (protection contre React StrictMode)
 * Map userId -> boolean
 */
const globalAnalysisLock = new Map<string, boolean>();

/**
 * Déclenche l'analyse automatique du contenu utilisateur
 * Fire-and-forget : ne bloque pas le flux utilisateur
 */
async function triggerContentAnalysis(user: UserProfil): Promise<void> {
    // Si userId est vide, récupérer depuis la session
    let userId = user.idUser;
    if (!userId) {
        userId = await AuthSessionManager.getUserIdAsync() || "";
    }

    if (!userId) {
        return;
    }

    // Protection synchrone contre les appels multiples
    if (globalAnalysisLock.get(userId)) {
        console.log('[triggerContentAnalysis] Analyse déjà en cours pour', userId, '- SKIP');
        return;
    }

    // Verrouiller immédiatement (AVANT l'appel async)
    globalAnalysisLock.set(userId, true);
    console.log('[triggerContentAnalysis] Déclenchement analyse pour', userId);

    analyzeUserContent({
        userId: userId,
        name: user.name,
        lastname: user.lastname,
        username: user.username
    });

    // Libérer le verrou après 3 secondes
    setTimeout(() => {
        globalAnalysisLock.delete(userId);
        console.log('[triggerContentAnalysis] Verrou libéré pour', userId);
    }, 3000);
}

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;
    avatarUrl: string | undefined;

    fetchUser: () => Promise<UserProfil>;
    fetchAll: () => void;
    addUser: (user: UserProfil) => Promise<boolean>;
    updateUser: (user: UserProfil) => Promise<void>;
    deleteUser: (userId: string, deleteType?: 'soft' | 'hard') => Promise<boolean>;
    restoreUser: (userId: string) => Promise<boolean>;
    uploadAvatar: (user: UserProfil, file: File) => void;
    getAvatarUrl: (userAvatarUrl: string) => void;
    userGroups: Group[];
    fetchUserGroups: (userId: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
    currentUser: null,
    users: null,
    error: null,
    avatarUrl: undefined,
    userGroups: [],

    fetchUser: async () => {
        const result = await UserApi.fetchUser();
        if (result.error) {
            set({error: result.error, currentUser: null});
            return null;
        }
        set({currentUser: result, error: null});

        // Déclencher l'analyse au premier login (une seule fois grâce à first_login)
        if (result?.first_login === true) {
            console.log('[fetchUser] first_login détecté, déclenchement analyse');

            // Lancer l'analyse en arrière-plan (protégé par globalAnalysisLock)
            triggerContentAnalysis(result);

            // Mettre à jour first_login à false pour éviter les futures analyses
            const updatedUser = { ...result, first_login: false };
            await UserApi.updateUser(result.idUser, updatedUser);
            set({currentUser: updatedUser, error: null});
        }

        return result;
    },

    fetchAll: async () => {
        const allUsers = await UserApi.fetchAll();
        if (!allUsers) set({error: "Impossible de récupérer les utilisateurs"});
        else set({users: allUsers, error: null});
    },

    addUser: async (user) => {
        const success = await UserApi.addUser(user);
        if (!success) {
            set({ error: "Impossible d'ajouter l'utilisateur" });
        } else {
            set({ error: null });
            triggerContentAnalysis(user);
        }
        return success;
    },

    updateUser: async (user: UserProfil) => {
        const oldUser = get().currentUser;
        const result = await UserApi.updateUser(user.idUser, user);

        if (!result) {
            set({ error: "Erreur lors de la modification de l'utilisateur" });
        } else {
            // Mettre à jour currentUser dans le store
            set({ currentUser: user, error: null });

            // Analyser seulement si name/lastname/username ont changé
            const contentChanged =
                oldUser?.name !== user.name ||
                oldUser?.lastname !== user.lastname ||
                oldUser?.username !== user.username;

            if (contentChanged) {
                triggerContentAnalysis(user);
            }
        }
    },

    deleteUser: async (userId: string, deleteType: 'soft' | 'hard' = 'soft') => {
        const result = await UserApi.deleteUser(userId, deleteType);

        if (!result.success) {
            console.log(result.error)
            set({error: result.error || "Erreur lors de la suppression de l'utilisateur"});
            return false;
        }

        const currentUsers = get().users;
        if (currentUsers) {
            if (deleteType === 'soft') {
                set({
                    users: currentUsers.map(u =>
                        u.idUser === userId ? {...u, isSoftDelete: true} : u
                    ),
                    error: null
                });
            } else {
                set({
                    users: currentUsers.filter(u => u.idUser !== userId),
                    error: null
                });
            }
        }

        return true;
    },

    restoreUser: async (userId: string) => {
        const result = await UserApi.restoreUser(userId);

        if (!result.success) {
            set({error: result.error || "Erreur lors de la restauration de l'utilisateur"});
            return false;
        }

        const currentUsers = get().users;
        if (currentUsers) {
            set({
                users: currentUsers.map(u =>
                    u.idUser === userId ? {...u, isSoftDelete: false} : u
                ),
                error: null
            });
        }

        return true;
    },

    uploadAvatar: async (user: UserProfil, file: File) => {
        const result = await UserApi.uploadAvatarImg(user, file);
        if (!result) set({error: "Erreur lors de la création de l'espace avatar"});
        else set({avatarUrl: result, error: null});
    },

    getAvatarUrl: async (userAvatarUrl) => {
        try {
            const url = await UserApi.getAvatarUrl(userAvatarUrl);

            if (!url) {
                set({error: "Impossible de récupérer l'avatar", avatarUrl: undefined});
                return;
            }

            set({avatarUrl: url, error: null});

        } catch (err) {
            console.error(err);
            set({error: "Erreur lors de la récupération de l'avatar", avatarUrl: undefined});
        }
    },
    fetchUserGroups: async (userId: string) => {
        const result = await UserApi.fetchUserGroups(userId);
        if (!result.success) {
            set({ error: result.error, userGroups: [] });
        } else {
            set({ userGroups: result.groups, error: null });
        }
    },
}));