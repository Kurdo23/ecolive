import type {Badge} from "@/domain/interfaces/Badge.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts"
import {supabase} from "@/api/supabaseClient.ts";
const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/badges";

export class BadgeApi {

    static async fetchAllBadges(): Promise<Badge[]> {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const res = await fetch(`${BASE_URL}/all`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur fetchAllBadges:", data.error || "Erreur inconnue");
            return [];
        }

        return data.badges;
    }

    static async fetchUserBadges(idUser: string) {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const res = await fetch(`${BASE_URL}/user/${idUser}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }

    static async addBadge(badge: Badge): Promise<Badge | null> {
        const token = await AuthSessionManager.getAccessTokenAsync();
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
            return null;
        }

        return data.badge;
    }

    static async linkBadgeToUser(idUser: string, idBadge: number): Promise<boolean> {
        const token = await AuthSessionManager.getAccessTokenAsync();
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
    static async updateBadge(idBadge: number, badge: Badge): Promise<boolean> {
        const token = await AuthSessionManager.getAccessTokenAsync();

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
    static async deleteBadge(idBadge: number): Promise<boolean> {
        const token = await AuthSessionManager.getAccessTokenAsync();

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

    /**
     * Vus que le bucket des badges est pprivés, il faut utiliser une signedUrl
     *
     * @param path
     */
    static async getBadgeUrl(path: string) {
        try {
            const { data, error } = await supabase.storage.from("badges").createSignedUrl(path, 60);

            if (error || !data?.signedUrl) {
                console.error("Impossible de récupérer le badge !", error);
                return null;
            }

            return data.signedUrl;
        } catch (e) {
            console.error("Erreur inattendue :", e);
            return null;
        }
    }


    static async uploadBadgeUrl(badge: Badge, file: File) {
        try {

            // URL : <idBadge>/<nom de l'image>
            const filePath = `${badge.idBadge}/${file.name}`;

            /**
             *  URL complète : badges/<idBadge>/<nom du badge>, le upsert true remplace l'image si elle existe déjà
             */
            const { error: uploadError } = await supabase.storage
                .from("badges")
                .upload(filePath, file, { upsert: true });

            if (uploadError) {
                console.error("Erreur lors de l'upload du badge :", uploadError.message);
                return null;
            }

            // Mettre à jour le badge avec le chemin du fichier
            await this.updateBadge(badge.idBadge, { ...badge, avatar_badge: filePath });

            // Génère directement une signed URL si besoin pour affichage immédiat
            return await this.getBadgeUrl(filePath);

        } catch (e) {
            console.error("Erreur inattendue :", e);
            return false;
        }
    }
}
