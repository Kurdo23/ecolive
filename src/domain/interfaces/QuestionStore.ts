import type {Question} from "@/domain/types/Question.ts";

export interface QuestionStore {
    questions: Question[];
    categories: string[];
    loading: boolean;
    error: string | null;
    fetchQuestions: () => Promise<void>;
    reset: () => void;
}