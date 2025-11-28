
import { create } from "zustand";
import { QuestionaryService } from "@/domain/QuestionaryService";

interface QuestionaryState {
    loading: boolean;
    error: string | null;
    success: boolean;
    submitQuestionary: (
        userId: string,
        answers: Record<number, string | number>
    ) => Promise<void>;
    reset: () => void;
}

export const useQuestionaryStore = create<QuestionaryState>((set) => ({
    loading: false,
    error: null,
    success: false,

    /**
     * Envoie le questionnaire et met à jour l'état global
     */
    submitQuestionary: async (userId, answers) => {
        set({ loading: true, error: null, success: false });
        try {
            // ✅ Ne passe plus isSimulation, le service le met par défaut à TRUE
            await QuestionaryService.submitQuestionary(userId, answers);
            set({ loading: false, success: true });
        } catch (err: any) {
            console.error("❌ Erreur lors de l'envoi du questionnaire :", err);
            set({
                loading: false,
                error: err?.message ?? "Erreur inconnue",
                success: false,
            });
        }
    },

    /**
     * Réinitialise l'état (utile après affichage du message de succès ou erreur)
     */
    reset: () => set({ loading: false, error: null, success: false }),
}));
