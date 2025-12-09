import {supabase} from "@/api/supabaseClient.ts";

export async function getAuthToken(): Promise<string> {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.access_token) {
        throw new Error("Token d'authentification non disponible");
    }
    return data.session.access_token;
}