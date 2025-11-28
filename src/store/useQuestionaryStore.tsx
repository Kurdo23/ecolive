
import { create } from "zustand";

interface QuestionaryState {
    loading: boolean;
    error: string | null;
    success: boolean;
    submitQuestionary: (
        userId: string,
        answers: Record<number, { value: string | number; isMultipleChoice: boolean }>
    ) => Promise<void>;
    reset: () => void;
}

export const useQuestionaryStore = create<QuestionaryState>((set) => ({
    loading: false,
    error: null,
    success: false,

    /**
     * Envoie le questionnaire via l'Edge Function et met à jour l'état global
     */
    submitQuestionary: async (userId, answers) => {
        set({ loading: true, error: null, success: false });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/submitQuestionary`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId, answers, isSimulation: true }), // ✅ Par défaut true
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const result = await response.json();
            if (result.error) {
                throw new Error(result.error);
            }

            set({ loading: false, success: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            console.error("❌ Erreur lors de l'envoi du questionnaire :", message);
            set({ loading: false, error: message, success: false });
        }
    },

    /**
     * Réinitialise l'état (utile après affichage du message de succès ou erreur)
     */
    reset: () => set({ loading: false, error: null, success: false }),
}));
