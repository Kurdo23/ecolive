import { create } from "zustand";
import type { ValidateQuestionaryState } from "@/domain/interfaces/ValidateQuestionaryState.ts";
import { validateQuestionaryOnSupabase } from "@/api/validateQuestionaryService.ts";

export const useValidateQuestionaryStore = create<ValidateQuestionaryState>((set) => ({
    validating: false,
    error: null,
    success: false,

    validateQuestionary: async (questionaryId: number) => {
        set({ validating: true, error: null, success: false });

        try {
            await validateQuestionaryOnSupabase(questionaryId);
            set({ validating: false, success: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message, validating: false, success: false });
        }
    },

    reset: () => set({ validating: false, error: null, success: false }),
}));
