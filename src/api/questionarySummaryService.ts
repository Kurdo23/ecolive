import type { AnswerSummary } from "@/domain/interfaces/AnswerSummary";

const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const AUTH_HEADER = `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`;

export async function getQuestionarySummary(userId: string): Promise<AnswerSummary[]> {
    const response = await fetch(`${BASE_URL}/getQuestionarySummary`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: AUTH_HEADER,
        },
        body: JSON.stringify({ userId }),
    });

    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

    const data: AnswerSummary[] = await response.json();
    return data;
}
