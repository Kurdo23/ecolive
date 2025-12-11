import type { ChallengeInterface } from "@/domain/interfaces/ChallengeInterface.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const BASE_URL =
    import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/challenges";

export class ChallengeApi {

    // ================= GET ALL =================
    static async fetchChallenges(): Promise<ChallengeInterface[]> {
        const accessToken = AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!res.ok) {
            console.error("Erreur fetchChallenges");
            return [];
        }

        return res.json();
    }

    // ================= GET ONE =================
    static async fetchChallengeById(idChallenge: number): Promise<ChallengeInterface | null> {
        const accessToken = await AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/${idChallenge}`, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!res.ok) {
            console.error("Erreur fetchChallengeById");
            return null;
        }

        return res.json();
    }

    // ================= CREATE =================
    static async addChallenge(challenge: Partial<ChallengeInterface>): Promise<ChallengeInterface | null> {
        const accessToken = AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(challenge),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error("Erreur addChallenge:", data.error || "Erreur inconnue");
            return null;
        }

        return data.challenge;
    }

    static async updateChallenge(idChallenge: number,payload: Partial<ChallengeInterface>): Promise<ChallengeInterface | null> {
        const accessToken = AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/${idChallenge}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error(
                "Erreur updateChallenge:",
                data.error || "Erreur inconnue"
            );
            return null;
        }

        return data.challenge;
    }

    static async deleteChallenge(idChallenge: number): Promise<boolean> {
        const accessToken = AuthSessionManager.getAccessTokenAsync();

        const res = await fetch(`${BASE_URL}/${idChallenge}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        const data = await res.json();

        if (!res.ok || data.success === false) {
            console.error(
                "Erreur deleteChallenge:",
                data.error || "Erreur inconnue"
            );
            return false;
        }

        return true;
    }
}
