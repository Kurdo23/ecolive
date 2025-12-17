import type {Badge} from "@/domain/interfaces/Badge.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts"
import {supabase} from "@/api/supabaseClient.ts";
const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/badges";

export class BadgeApi {
    static async fetchUserBadges(idUser: string) {
        const token = AuthSessionManager.getAccessToken()
        const res = await fetch(`${BASE_URL}/user/${idUser}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }

    static async addBadge(badge: Badge): Promise<boolean> {
        const token = AuthSessionManager.getAccessToken()

        const res = await fetch(`${BASE_URL}/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(badge),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur addBadge:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
    }

    static async linkBadgeToUser(idUser: string, idBadge: string): Promise<boolean> {
        const token = AuthSessionManager.getAccessToken();
        const res = await fetch(`${BASE_URL}/link`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({idUser, idBadge}),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur linkBadgeToUser:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
    }

    // PUT /badges/:idBadge
    static async updateBadge(idBadge: string, badge: Badge
    ): Promise<boolean> {
        const token = AuthSessionManager.getAccessToken()

        const res = await fetch(`${BASE_URL}/${idBadge}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(badge),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur updateBadge:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
    }

    // DELETE /badges/:idBadge
    static async deleteBadge(idBadge: string): Promise<boolean> {
        const token = AuthSessionManager.getAccessToken()

        const res = await fetch(`${BASE_URL}/${idBadge}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur deleteBadge:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
    }
    static async getBadgeUrl(url: string) {
        const {data} = supabase.storage.from("badges").getPublicUrl(url);

        if (!data?.publicUrl) {
            console.error("Impossible de récupérer le badge !");
            return null;
        }

        return data.publicUrl;
    }

    static async uploadBadgeUrl(badge: Badge, file: File) {
        try {

            // URL : <idBadge>/<nom de l'image>
            const filePath = `${badge.idBadge}/${file.name}`;

            /**
             *  URL complète : badges/<idBadge>/<nom du badge>, le upsert true remplace l'image si elle existe déjà
             */
            const {error: uploadError } = await supabase.storage.from("badges").upload(filePath, file, {upsert: true});

            if (uploadError) {
                console.error("Erreur lors de l'upload de l'avatar :", uploadError.message);
                return null;
            }

            // Récupère l'url pour afficher dans le front l'image si besoin (return)
            const { data: publicUrlData } = supabase.storage.from("badges").getPublicUrl(filePath);

            if (!publicUrlData?.publicUrl) {
                console.error("Impossible de récupérer l'image !");
                return null;
            }

            const publicUrl = publicUrlData.publicUrl;

            // Mettre à jour l'utiilisateur avec sa nouvelle URL avatar
            await this.updateBadge(badge.idBadge, { ...badge, avatar_badge: filePath });

            // Return l'URL pour afficher l'image dans le front (par exemple upload d'un nouveau badge)
            return publicUrl;

        } catch (e) {
            console.error("Erreur inattendue :", e);
            return null;
        }
    }
}
