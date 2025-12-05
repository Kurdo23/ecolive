import { create } from "zustand";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import { UserApi } from "@/api/userService.ts";

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;
    avatarUrl: string | null;

    fetchUser: (id: string, token: string) => void;
    fetchAll: (token: string) => void;
    addUser: (user: UserProfil, token: string) => Promise<boolean>;
    creatStorageAvatar: (userId: string) => void;
    getAvatarUrl: (userId: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
    currentUser: null,
    users: null,
    error: null,
    avatarUrl: null,

    fetchUser: async (id, token) => {
        const user = await UserApi.fetchUser(id, token);
        if (!user) set({ error: "Impossible de récupérer l'utilisateur" });
        else set({ currentUser: user, error: null });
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

    creatStorageAvatar: async (userId) => {
        const result = await UserApi.createStorageUser(userId);
        if (!result.success) set({ error: result.error || "Erreur lors de la création de l'espace avatar" });
        else set({ error: null });
        return result;
    },

    getAvatarUrl: async (userId) => {
        try {
            const url = UserApi.getAvatarUrl(userId);

            if (!url) {
                set({ error: "Impossible de récupérer l'avatar", avatarUrl: null });
                return;
            }

            set({ avatarUrl: url, error: null });
        } catch (err) {
            console.error(err);
            set({ error: "Erreur lors de la récupération de l'avatar", avatarUrl: null });
        }
    },
}));
