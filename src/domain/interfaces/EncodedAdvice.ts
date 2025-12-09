/**
 * Interface pour un conseil encodé
 */
export interface EncodedAdvice {
    id: number;
    created_at: string;
    type: "encoded";
    adviceId: number;
    name: string;
    content: string;
    difficulty: number;
    amountToGet: number;
    isGreater: boolean;
    question: {
        id: number;
        description: string;
        category: string;
    };
}