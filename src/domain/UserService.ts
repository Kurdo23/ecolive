import { supabase } from "@/api/supabaseClient";
import type { UserProfil } from "./UserProfil";

class UserService {

    /** Récupère un utilisateur spécifique par ID */
    async fetchUser(id: string): Promise<UserProfil | null> {
        const { data, error } = await supabase
            .from("User")
            .select()
            .eq("idUser", id)
            .single();

        if (error) {
            console.error("Erreur lors de la requête fetchUser :", error.message);
            return null;
        }

        return data as UserProfil;
    }

    /** Récupère tous les utilisateurs */
    async fetchUsers(): Promise<UserProfil[] | null> {
        const { data, error } = await supabase
            .from("User")
            .select();

        if (error) {
            console.error("Erreur lors de la requête fetchUsers:", error.message);
            return null;
        }

        return data as UserProfil[];
    }

    /** Ajoute un utilisateur dans la base de données */
    async addUser(userProfil: UserProfil): Promise<boolean> {
        const { error } = await supabase
            .from('User')
            .insert({
                idUser: userProfil.id,
                name: userProfil.name,
                lastname: userProfil.lastname,
                email: userProfil.email,
                username: userProfil.username,
                isadmin: userProfil.isadmin,
                dateinscription: userProfil.dateinscription,
                lastmodified: userProfil.lastmodified,
                xp: userProfil.xp
            });

        if (error) {
            console.error("Erreur lors de addUser:", error.message);
            return false;
        }

        return true;
    }
}

/** Export singleton pour import simple */
export const userService = new UserService();
