export interface ValidateQuestionaryState {
    validating: boolean;
    error: string | null;
    success: boolean;
    validateQuestionary: (questionaryId: number) => Promise<void>;
    reset: () => void;
}