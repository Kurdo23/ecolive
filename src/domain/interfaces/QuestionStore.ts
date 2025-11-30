import type {Question} from "@/domain/types/Question.ts";
import type {Category} from "@/domain/interfaces/Category.ts";

export interface QuestionStore {
    questions: Question[];
    categories: Category[];
    loading: boolean;
    error: string | null;
    fetchQuestions: () => Promise<void>;
    reset: () => void;
}