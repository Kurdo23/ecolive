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

    static async fetchUserBadges(idUser: string): Promise<Badge[]> {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const res = await fetch(`${BASE_URL}/user/${idUser}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur fetchUserBadges:", data.error || "Erreur inconnue");
            return [];
        }

        return data.badges;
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

    static async fetchFavoriteBadges(idUser: string): Promise<Badge[]> {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const res = await fetch(`${BASE_URL}/user/${idUser}/favorites`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur fetchFavoriteBadges:", data.error || "Erreur inconnue");
            return [];
        }

        return data.badges;
    }

    static async toggleFavoriteBadge(idUser: string, idBadge: number, isFavorite: boolean): Promise<boolean> {
        const token = await AuthSessionManager.getAccessTokenAsync();
        const res = await fetch(`${BASE_URL}/user/${idUser}/favorite/${idBadge}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ isFavorite }),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur toggleFavoriteBadge:", data.error || "Erreur inconnue");
            return false;
        }

        return true;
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
    static async getBadgeUrl(path: string | null) {
        if (!path || path.trim() === "") {
            return null;
        }

        try {
            const { data, error } = await supabase.storage
                .from("badges")
                .createSignedUrl(path, 60);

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

    static async uploadBadgeImage(badge: Badge, file: File): Promise<string | null> {
        try {
            if (!file) return null;

            const filePath = `${badge.idBadge}/${file.name}`;

            const { error } = await supabase.storage
                .from("badges")
                .upload(filePath, file, { upsert: true });

            if (error) {
                console.error("Erreur upload badge :", error.message);
                return null;
            }

            const success = await this.updateBadge(badge.idBadge, {
                ...badge,
                avatar_badge: filePath,
            });

            if (!success) return null;

            return filePath;
        } catch (e) {
            console.error("Erreur inattendue uploadBadgeImage :", e);
            return null;
        }
    }

}
