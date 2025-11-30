import { create } from "zustand";
import type { UserProfil } from "@/domain/UserProfil";
import {UserApi} from "@/api/userService.ts";

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;

    fetchUser: (id: string, token: string) => void;
    fetchAll: (token: string) => void;
    addUser: (user: UserProfil, token: string) => Promise<boolean>;
}

export const useUserStore = create<UserState>((set) => ({
    currentUser: null,
    users: null,
    error: null,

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
}));
