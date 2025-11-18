import { create } from "zustand";
import { supabase } from "@/api/supabaseClient.ts";
import type { UserProfil } from "@/domain/UserProfil.ts";

interface UserState {
    fetchUser: (id: string) => Promise<UserProfil | null>;
    fetchUsers: () => Promise<UserProfil[] | null>;
    addUser: (userProfil: UserProfil) => void;
}

export const useUserRepo = create<UserState>(() => ({
    /**
     * Récupère un utilisateur spécifique sur base de son UID
     *
     * @param id le UID de l'utilisateur (récupéré dans la session)
     */
    fetchUser: async (id: string) => {
        const { data, error } = await supabase
            .from("User")
            .select()
            .eq("idUser", id)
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
     */
    fetchUsers: async () => {
        const { data, error } = await supabase
            .from("User")
            .select();

        if (error) {
            console.error("Erreur lors de la requête:", error.message);
            return null;
        }

        return data as UserProfil[];
    },

    /**
     * Permet d'ajouter un utilisateur dans la base de donnée
     *
     * @param userProfil "l'objet" qui représente les données de l'utilisateur lors de osn ajout
     */
    addUser: async (userProfil) => {
        const { error } = await supabase
            .from('User')
            .insert({idUser: userProfil.id, name: userProfil.name, lastname: userProfil.lastname,
                email: userProfil.email, username: userProfil.username, isadmin: userProfil.isadmin,
                dateinscription: userProfil.dateinscription, lastmodified: userProfil.lastmodified, xp: userProfil.xp})

        if(error){
            console.error("Erreur lors de la requête: ", error.message)
        }
    }
}));
