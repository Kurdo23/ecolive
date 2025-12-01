import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";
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

}
