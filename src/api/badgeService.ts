import type {Badge} from "@/domain/interfaces/Badge.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts"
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
    static async updateBadge(idBadge: string, badge: { name?: string;
            description?: string;
            idChallenge?: string;
            badgeDate?: string;
        }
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
}
