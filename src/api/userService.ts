import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";
import {supabase} from "@/api/supabaseClient.ts";
const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/users";

export class UserApi {
    static async fetchUser(id: string, token: string) {
        const res = await fetch(`${BASE_URL}/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }


    static async fetchAll(token: string) {
        const res = await fetch(`${BASE_URL}/all`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        return res.json();
    }

    static async addUser(user: UserProfil, token: string): Promise<boolean> {
        const res = await fetch(`${BASE_URL}/add`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": token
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

    static async createStorageUser(userId: string) {
        try {
            const emptyFile = new Blob([""], { type: "text/plain" });

            const { data, error } = await supabase.storage
                .from("avatars")
                .upload(userId, emptyFile, { upsert: true });

            if (error) {
                console.error("Erreur lors de la création de l'espace utilisateur :", error.message);
                return { success: false, error: error.message };
            }

            return { success: true, data };
        } catch (err) {
            console.error("Erreur inattendue :", err);
            return { success: false, error: (err as Error).message };
        }
    }

    static getAvatarUrl(userId: string) {
        const {data} = supabase.storage.from("avatars").getPublicUrl(userId);

        if (!data?.publicUrl) {
            console.error("Impossible de récupérer l'URL publique pour l'avatar :", userId);
            return null;
        }

        return data.publicUrl;
    }
}
