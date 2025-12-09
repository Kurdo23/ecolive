/**
 * Interface pour un conseil à choix multiples
 */
export interface MultipleChoiceAdvice {
    id: number;
    created_at: string;
    type: "multiple_choice";
    adviceId: number;
    name: string;
    content: string;
    difficulty: number;
    multipleChoice: {
        id: number;
        name: string;
        value: number;
    };
    question: {
        id: number;
        description: string;
        category: string;
    };
}