
import { create } from "zustand";

interface ValidateQuestionaryState {
    validating: boolean;
    error: string | null;
    success: boolean;
    validateQuestionary: (questionaryId: number) => Promise<void>;
    reset: () => void;
}

export const useValidateQuestionaryStore = create<ValidateQuestionaryState>((set) => ({
    validating: false,
    error: null,
    success: false,

    validateQuestionary: async (questionaryId: number) => {
        set({ validating: true, error: null, success: false });
        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/validateQuestionary`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ questionaryId }),
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const result = await response.json();
            if (result.error) {
                throw new Error(result.error);
            }

            set({ validating: false, success: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message, validating: false, success: false });
        }
    },

    reset: () => set({ validating: false, error: null, success: false }),
}));
