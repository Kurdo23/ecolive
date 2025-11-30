import { create } from "zustand";

interface QuestionaryCheckState {
    hasQuestionary: boolean | null;   // null = inconnu
    loading: boolean;
    error: string | null;
    checkQuestionary: (userId: string) => Promise<void>;
}

export const useQuestionaryCheckStore = create<QuestionaryCheckState>((set) => ({
    hasQuestionary: null,
    loading: false,
    error: null,

    checkQuestionary: async (userId: string) => {
        set({ loading: true, error: null });

        try {
            const res = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getLastQuestionaryId`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId }),
                }
            );

            if (!res.ok) throw new Error("Erreur API");

            const result = await res.json();

            set({
                hasQuestionary: !!result?.idQuestionary,
                loading: false
            });

        } catch (err: any) {
            console.error("Erreur dans checkQuestionary:", err);
            set({
                error: err.message ?? "Erreur inconnue",
                hasQuestionary: false,
                loading: false
            });
        }
    }
}));
