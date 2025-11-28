import { create } from "zustand";
import type { UserProfil } from "@/domain/UserProfil";
import {UserApi} from "@/api/userEdge";

interface UserState {
    currentUser: UserProfil | null;
    users: UserProfil[] | null;
    error: string | null;

    fetchUser: (id: string) => Promise<UserProfil | null>;
    fetchAll: () => Promise<UserProfil[] | null>;
    addUser: (user: UserProfil) => Promise<boolean>;
}

export const useUserStore = create<UserState>((set) => ({
    currentUser: null,
    users: null,
    error: null,

    fetchUser: async (id) => {
        const user = await UserApi.fetchUser(id);
        if (!user) set({ error: "Impossible de récupérer l'utilisateur" });
        else set({ currentUser: user, error: null });
        return user;
    },

    fetchAll: async () => {
        const allUsers = await UserApi.fetchAll();
        if (!allUsers) set({ error: "Impossible de récupérer les utilisateurs" });
        else set({ users: allUsers, error: null });
        return allUsers;
    },

    addUser: async (user) => {
        const success = await UserApi.addUser(user);
        if (!success) set({ error: "Impossible d'ajouter l'utilisateur" });
        else set({ error: null });
        return success;
    },
}));
