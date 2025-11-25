
import { create } from "zustand";
import { supabase } from "@/api/supabaseClient";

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
            // ✅ Logique déplacée depuis QuestionService
            const { data, error } = await supabase
                .from("Question")
                .select(`
          idQuestion,
          description,
          TypeQuestion!inner(name),
          MultipleChoicesAnswer(idMultipleChoicesAnswer, name, value),
          questiondependency:questiondependency!questiondependency_question_fkey(
            idparentquestion,
            freetextcondition(expectedValue),
            multiplechoicecondition(expectedchoice)
          )
        `);

            if (error) throw error;

            // ✅ Extraction des catégories
            const uniqueCategories = Array.from(
                new Set(data.map((q: any) => q.TypeQuestion?.name ?? "Autres"))
            );

            set({
                questions: data,
                categories: uniqueCategories,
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
