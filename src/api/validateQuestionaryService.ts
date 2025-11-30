import type {ValidateQuestionaryResponse} from "@/domain/interfaces/ValidateQuestionaryResponse.ts";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function validateQuestionaryOnSupabase(questionaryId: number): Promise<void> {
    const response = await fetch(`${SUPABASE_URL}/validateQuestionary`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({ questionaryId }),
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const result: ValidateQuestionaryResponse = await response.json();
    if (result.error) {
        throw new Error(result.error);
    }
}
