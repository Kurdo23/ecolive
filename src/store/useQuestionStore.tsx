
import { create } from "zustand";

type Choice = { idMultipleChoicesAnswer: number; name: string; value: number };
type Dependency = {
    idparentquestion: number;
    freetextcondition?: { expectedValue: number }[];
    multiplechoicecondition?: { expectedchoice: number }[];
};
type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
    MultipleChoicesAnswer?: Choice[];
    questiondependency?: Dependency[];
};

interface QuestionStore {
    questions: Question[];
    categories: string[];
    loading: boolean;
    error: string | null;
    fetchQuestions: () => Promise<void>;
    reset: () => void;
}

export const useQuestionStore = create<QuestionStore>((set) => ({
    questions: [],
    categories: [],
    loading: false,
    error: null,

    fetchQuestions: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getQuestions`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
            });

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const result = await response.json();
            set({
                questions: result.questions,
                categories: result.categories,
                loading: false,
            });
        } catch (err: any) {
            set({
                error: err.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },

    reset: () => set({ questions: [], categories: [], loading: false, error: null }),
}));
