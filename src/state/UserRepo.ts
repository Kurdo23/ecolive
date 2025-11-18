import { create } from "zustand";
import { supabase } from "@/api/supabaseClient";
import type { UserProfil } from "@/domain/Interfaces/UserProfil.ts";

interface UserState {
    fetchUser: (uid: string) => Promise<UserProfil | null>;
    fetchUsers: () => Promise<UserProfil[] | null>;
}

export const useUserRepo = create<UserState>(() => ({
    /**
     * Récupère un utilisateur spécifique sur base de son UID
     *
     * TODO : changement probable lors de la fusion des tables profil et Users
     *
     * @param uid le UID de l'utilisateur (récupéré dans la session)
     */
    fetchUser: async (uid: string) => {
        const { data, error } = await supabase
            .from("Users")
            .select()
            .eq("UID", uid)
            .single();

        if (error) {
            console.error("Erreur lors de la requête :", error.message);
            return null;
        }

        return data as UserProfil;
    },

    /**
     * Récupère tous les utilisateurs et les return dans un tableau de type UserProfil
     *
     * TODO : changement probable lors de la fusion des tables profil et Users
     */
    fetchUsers: async () => {
        const { data, error } = await supabase
            .from("UID")
            .select();

        if (error) {
            console.error("Erreur lors de la requête:", error.message);
            return null;
        }

        return data as UserProfil[];
    },
}));
