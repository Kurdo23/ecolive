import { create } from "zustand";
import { QuestionService } from "@/domain/QuestionService.tsx";

type Choice = { idMultipleChoicesAnswer: number; name: string; value: number };
type Dependency = {
    idparentquestion: number;
    freetextcondition?: { expectedValue: number }[];
    multiplechoicecondition?: { expectedchoice: number }[];
};
type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string }; // ✅ objet, pas tableau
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
            const data = await QuestionService.getAllQuestionsWithDependencies();

            // ✅ Extraction robuste des catégories
            const uniqueCategories = Array.from(
                new Set(
                    data.map((q) => q.TypeQuestion?.name ?? "Autres")
                )
            );

            set({
                questions: data,
                categories: uniqueCategories,
                loading: false,
            });
        } catch (err) {
            set({
                error: err instanceof Error ? err.message : JSON.stringify(err),
                loading: false,
            });
        }
    },

    reset: () => set({ questions: [], categories: [], loading: false, error: null }),
}));
