import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";
import {supabase} from "@/api/supabaseClient.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";
const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/users";

export class UserApi {
    static async fetchUser() {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const currentUserId = await AuthSessionManager.getUserIdAsync();

        const res = await fetch(`${BASE_URL}/${currentUserId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }

    static async fetchAll() {
        const token = await AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/all`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }

    static async addUser(user: UserProfil): Promise<boolean> {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const session = AuthSessionManager.getSession();

        if(session?.user.id && session?.user.email){
            user.idUser = session.user.id;
            user.email = session.user.email;
        }

        const res = await fetch(`${BASE_URL}/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(user)
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
    }

    static async updateUser(id: string, userUpdated: UserProfil) {
        const token = await AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/update/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(userUpdated),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur updateUser:", data.error || "Erreur inconnue");
            return { success: false, error: data.error };
        }

        return { success: true, user: data.user };
    }

    /**
     * Supprimer un utilisateur
     * @param userId - ID de l'utilisateur à supprimer
     * @param deleteType - Type de suppression : "soft" (par défaut) ou "hard"
     * @returns Promise avec le résultat de la suppression
     */
    static async deleteUser(userId: string, deleteType: 'soft' | 'hard' = 'soft') {
        const token = await AuthSessionManager.getAccessTokenAsync();

        try {
            const res = await fetch(`https://wmqyotlomevvdswmiful.supabase.co/functions/v1/deleteUser/${userId}?type=${deleteType}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json();

            if (!res.ok || data.success === false) {
                console.error("Erreur deleteUser:", data.error || "Erreur inconnue");
                return { success: false, error: data.error || "Erreur lors de la suppression" };
            }

            return { success: true, message: data.message };
        } catch (error) {
            console.error("Erreur réseau deleteUser:", error);
            return { success: false, error: "Erreur réseau lors de la suppression" };
        }
    }

    /**
     * Restaurer un utilisateur soft deleted
     * @param userId - ID de l'utilisateur à restaurer
     * @returns Promise avec le résultat de la restauration
     */
    static async restoreUser(userId: string) {
        const token = await AuthSessionManager.getAccessTokenAsync();

        try {
            const res = await fetch(`https://wmqyotlomevvdswmiful.supabase.co/functions/v1/deleteUser/${userId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json();

            if (!res.ok || data.success === false) {
                console.error("Erreur restoreUser:", data.error || "Erreur inconnue");
                return { success: false, error: data.error || "Erreur lors de la restauration" };
            }

            return { success: true, message: data.message, user: data.user };
        } catch (error) {
            console.error("Erreur réseau restoreUser:", error);
            return { success: false, error: "Erreur réseau lors de la restauration" };
        }
    }

    static async getAvatarUrl(url: string) {
        const {data} = supabase.storage.from("avatars").getPublicUrl(url);

        if (!data?.publicUrl) {
            console.error("Impossible de récupérer la photo de profil !");
            return null;
        }

        return data.publicUrl;
    }

    static async uploadAvatarImg(user: UserProfil, file: File) {
        try {

            // URL : <idUser>/<nom de l'image>
            const filePath = `${user.idUser}/${file.name}`;

            /**
             *  URL complète : avatar/<idUser>/<nom de l'image>, le upsert true remplace l'image si elle existe déjà
             */
            const {error: uploadError } = await supabase.storage.from("avatars").upload(filePath, file, {upsert: true});

            if (uploadError) {
                console.error("Erreur lors de l'upload de l'avatar :", uploadError.message);
                return null;
            }

            // Récupère l'url pour afficher dans le front l'image si besoin (return)
            const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(filePath);

            if (!publicUrlData?.publicUrl) {
                console.error("Impossible de récupérer l'image !");
                return null;
            }

            const publicUrl = publicUrlData.publicUrl;

            // Mettre à jour l'utiilisateur avec sa nouvelle URL avatar
            await this.updateUser(user.idUser, { ...user, avatar: filePath });

            // Return l'URL pour afficher l'image dans le front (par exemple upload d'une nouvell photo de profil)
            return publicUrl;

        } catch (e) {
            console.error("Erreur inattendue :", e);
            return null;
        }
    }
}