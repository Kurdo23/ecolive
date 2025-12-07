import { create } from "zustand";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import { UserApi } from "@/api/userService.ts";

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;
    avatarUrl: string | undefined;
    accountCompleted: boolean;

    fetchUser: (id: string, token: string) => Promise<UserProfil>;
    fetchAll: (token: string) => void;
    addUser: (user: UserProfil, token: string) => Promise<boolean>;
    updateUser: (user: UserProfil, token: string) => void;
    uploadAvatar: (user: UserProfil, file : File, token: string) => void;
    getAvatarUrl: (userAvatarUrl: string) => void;
    setAccountCompleted: (completed: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
    currentUser: null,
    users: null,
    error: null,
    avatarUrl: undefined,
    accountCompleted: false,

    fetchUser: async (id, token) => {
        const result = await UserApi.fetchUser(id, token);
        if (result.error) {
            set({error: result.error, currentUser: null});
            return null;
        }
        set({currentUser: result, error: null});
        return result;
    },
    fetchAll: async (token: string) => {
        const allUsers = await UserApi.fetchAll(token);
        if (!allUsers) set({ error: "Impossible de récupérer les utilisateurs" });
        else set({ users: allUsers, error: null });
    },

    addUser: async (user, token) => {
        const success = await UserApi.addUser(user, token);
        if (!success) set({ error: "Impossible d'ajouter l'utilisateur" });
        else set({ error: null });
        return success;
    },

    uploadAvatar: async (user: UserProfil, file : File, token: string) => {
        const result = await UserApi.uploadAvatarImg(user, file, token);
        if (!result) set({ error: "Erreur lors de la création de l'espace avatar" });
        else set({ avatarUrl: result, error: null });
    },

    updateUser: async (user: UserProfil, token: string) => {
        const result = await UserApi.updateUser(user.idUser, user, token);
        if (!result) set({ error: "Erreur lors de la modification de l'utilisateur" });
    },

    getAvatarUrl: async (userAvatarUrl) => {
        try {
            const url = await UserApi.getAvatarUrl(userAvatarUrl);

            if (!url) {
                set({ error: "Impossible de récupérer l'avatar", avatarUrl: undefined });
                return;
            }

            set({ avatarUrl: url, error: null });

        } catch (err) {
            console.error(err);
            set({ error: "Erreur lors de la récupération de l'avatar", avatarUrl: undefined });
        }
    },
    setAccountCompleted: (completed: boolean) => {
        set({ accountCompleted: completed });
    }
}));
