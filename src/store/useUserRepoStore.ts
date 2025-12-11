import { create } from "zustand";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import { UserApi } from "@/api/userService.ts";

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;
    avatarUrl: string | undefined;

    fetchUser: () => Promise<UserProfil>;
    fetchAll: () => void;
    addUser: (user: UserProfil) => Promise<boolean>;
    updateUser: (user: UserProfil) => void;
    uploadAvatar: (user: UserProfil, file : File) => void;
    getAvatarUrl: (userAvatarUrl: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
    currentUser: null,
    users: null,
    error: null,
    avatarUrl: undefined,

    fetchUser: async () => {
        const result = await UserApi.fetchUser();
        if (result.error) {
            set({error: result.error, currentUser: null});
            return null;
        }
        set({currentUser: result, error: null});
        return result;
    },
    fetchAll: async () => {
        const allUsers = await UserApi.fetchAll();
        if (!allUsers) set({ error: "Impossible de récupérer les utilisateurs" });
        else set({ users: allUsers, error: null });
    },

    addUser: async (user) => {
        const success = await UserApi.addUser(user);
        if (!success) set({ error: "Impossible d'ajouter l'utilisateur" });
        else set({ error: null });
        return success;
    },

    uploadAvatar: async (user: UserProfil, file : File) => {
        const result = await UserApi.uploadAvatarImg(user, file);
        if (!result) set({ error: "Erreur lors de la création de l'espace avatar" });
        else set({ avatarUrl: result, error: null });
    },

    updateUser: async (user: UserProfil) => {
        const result = await UserApi.updateUser(user.idUser, user);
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

}));
