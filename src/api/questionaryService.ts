import type {QuestionaryAnswers} from "@/domain/interfaces/QuestionaryAnswers.ts";

const BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const AUTH_HEADER = `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`;

export async function getLastQuestionaryId(userId: string): Promise<string | null> {
    const response = await fetch(`${BASE_URL}/getLastQuestionaryId`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: AUTH_HEADER,
        },
        body: JSON.stringify({ userId }),
    });

    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
    const result = await response.json();
    return result.idQuestionary ?? null;
}

export async function submitQuestionary(userId: string, answers: QuestionaryAnswers): Promise<void> {
    const response = await fetch(`${BASE_URL}/submitQuestionary`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: AUTH_HEADER,
        },
        body: JSON.stringify({ userId, answers, isSimulation: true }),
    });

    if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
    const result = await response.json();
    if (result.error) throw new Error(result.error);
}
