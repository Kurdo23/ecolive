import {supabase} from "@/api/supabaseClient.ts";

export async function getCurrentUserId(): Promise<string> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
        throw new Error("Utilisateur non authentifié");
    }
    return data.user.id;
}