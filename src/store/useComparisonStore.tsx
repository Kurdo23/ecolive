
import { create } from "zustand";
import { supabase } from "@/api/supabaseClient";

interface ComparisonData {
    name: string;
    actuel: number;
    precedent: number;
}

interface ComparisonState {
    data: ComparisonData[];
    loading: boolean;
    error: string | null;
    fetchComparisonData: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useComparisonStore = create<ComparisonState>((set) => ({
    data: [],
    loading: false,
    error: null,

    fetchComparisonData: async (userId: string) => {
        set({ loading: true, error: null });
        try {
            // 1️⃣ Récupérer tous les questionnaires (triés par date)
            const { data: questionaries, error } = await supabase
                .from("Questionary")
                .select("idQuestionary, dateSended, isSimulation")
                .eq("idUser", userId)
                .order("dateSended", { ascending: false });

            if (error) throw error;
            if (!questionaries || questionaries.length === 0) {
                set({ data: [], loading: false });
                return;
            }

            const current = questionaries[0]; // Dernier questionnaire (actuel)
            // Trouver le précédent non simulation
            const previous = questionaries.find((q, index) => index > 0 && q.isSimulation === false);

            if (!previous) {
                set({ data: [], loading: false });
                return; // Pas de questionnaire précédent valide
            }

            // 2️⃣ Fonction pour calculer la répartition par catégorie (avec réponses libres)
            const getCategoryTotals = async (idQuestionary: number) => {
                const { data: choices } = await supabase
                    .from("Choice")
                    .select("idMultipleChoicesAnswer")
                    .eq("idQuestionary", idQuestionary);

                const { data: mcAnswers } = await supabase
                    .from("MultipleChoicesAnswer")
                    .select("idMultipleChoicesAnswer, idQuestion, value");

                const { data: questions } = await supabase
                    .from("Question")
                    .select("idQuestion, idTypeQuestion");

                const { data: types } = await supabase
                    .from("TypeQuestion")
                    .select("idTypeQuestion, name");

                const { data: encodedAnswers } = await supabase
                    .from("EncodedAnswer")
                    .select("idQuestion, value")
                    .eq("idQuestionary", idQuestionary);

                const { data: coeficients } = await supabase
                    .from("Coeficient")
                    .select("idQuestion, value");

                const mcMap = new Map(mcAnswers.map(mc => [mc.idMultipleChoicesAnswer, mc]));
                const questionToType = new Map(questions.map(q => [q.idQuestion, q.idTypeQuestion]));
                const coefByQuestion = new Map(coeficients.map(c => [c.idQuestion, Number(c.value ?? 0)]));

                const totals = new Map<number, number>();

                // Ajouter les choix multiples
                choices?.forEach(choice => {
                    const mc = mcMap.get(choice.idMultipleChoicesAnswer);
                    if (!mc) return;
                    const typeId = questionToType.get(mc.idQuestion);
                    if (!typeId) return;
                    totals.set(typeId, (totals.get(typeId) ?? 0) + (mc.value ?? 0));
                });

                // Ajouter les réponses libres pondérées
                encodedAnswers?.forEach(ea => {
                    const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
                    const contrib = Number(ea.value ?? 0) * coef;
                    const typeId = questionToType.get(ea.idQuestion);
                    if (typeId) {
                        totals.set(typeId, (totals.get(typeId) ?? 0) + contrib);
                    }
                });

                return types.map(t => ({ name: t.name, value: totals.get(t.idTypeQuestion) ?? 0 }));
            };

            // 3️⃣ Calculer les deux répartitions
            const currentData = await getCategoryTotals(current.idQuestionary);
            const previousData = await getCategoryTotals(previous.idQuestionary);

            // 4️⃣ Fusionner pour le graphe
            const merged = currentData.map(cat => {
                const prev = previousData.find(p => p.name === cat.name)?.value ?? 0;
                return { name: cat.name, actuel: cat.value, precedent: prev };
            });

            set({ data: merged, loading: false });
        } catch (err: any) {
            console.error("Erreur comparaison:", err);
            set({ error: err.message ?? "Erreur inconnue", loading: false });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));
