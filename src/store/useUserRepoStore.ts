import { create } from "zustand";
import type { UserProfil } from "@/domain/UserProfil";
import { userService } from "@/domain/UserService";

interface UserState {
    users: UserProfil[] | null;
    currentUser: UserProfil | null;
    error: string | null;

    fetchUser: (id: string) => Promise<UserProfil | null>;
    fetchUsers: () => Promise<UserProfil[] | null>;
    addUser: (userProfil: UserProfil) => Promise<boolean>;
}

export const useUserStore = create<UserState>((set) => ({
    users: null,
    currentUser: null,
    error: null,

    fetchUser: async (id) => {
        const user = await userService.fetchUser(id);
        if (!user) set({ error: "Impossible de récupérer l'utilisateur" });
        else set({ currentUser: user, error: null });
        return user;
    },

    fetchUsers: async () => {
        const allUsers = await userService.fetchUsers();
        if (!allUsers) set({ error: "Impossible de récupérer les utilisateurs" });
        else set({ users: allUsers, error: null });
        return allUsers;
    },

    addUser: async (userProfil) => {
        const success = await userService.addUser(userProfil);
        if (!success) set({ error: "Impossible d'ajouter l'utilisateur" });
        else set({ error: null });
        return success;
    }
}));
