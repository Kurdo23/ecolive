
export interface QuestionaryState {
    loading: boolean;
    error: string | null;
    success: boolean;
    hasQuestionary: boolean | null;

    checkQuestionary: (userId: string) => Promise<void>;

    submitQuestionary: (
        userId: string,
        answers: Record<number, { value: string | number; isMultipleChoice: boolean }>
    ) => Promise<void>;

    reset: () => void;
    resetSuccess: () => void;
}
