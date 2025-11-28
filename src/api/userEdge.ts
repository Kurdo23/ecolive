import type {UserProfil} from "@/domain/UserProfil.ts";
const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL + "/users";

export class UserApi {
    static async fetchUser(id: string) {
        const res = await fetch(`${BASE_URL}/${id}`);
        return res.json();
    }

    static async fetchAll() {
        const res = await fetch(`${BASE_URL}/all`);
        return res.json();
    }

    static async addUser(user: UserProfil): Promise<boolean> {
        const token = "Bearer " + import.meta.env.VITE_SUPABASE_ANON_KEY;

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
