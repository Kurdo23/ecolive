import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";

const API_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Récupère le classement des entreprises
 */
export async function getCompanyRanking(): Promise<CompanyRank[]> {
    const response = await fetch(`${API_URL}/getCompanyRanking`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data: CompanyRank[] = await response.json();
    return data;
}
