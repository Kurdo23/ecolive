import type {Question} from "@/domain/types/Question.ts";
import type {Category} from "@/domain/interfaces/Category.ts";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export interface QuestionResponse {
    questions: Question[];
    categories: Category[];
}

export async function fetchQuestionsFromSupabase(): Promise<QuestionResponse> {
    const response = await fetch(`${SUPABASE_URL}/getQuestions`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_KEY}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    return data as QuestionResponse;
}
