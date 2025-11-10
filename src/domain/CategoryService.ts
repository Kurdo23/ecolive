// src/domain/CategoryService.ts
import { supabase } from "@/api/supabaseClient";
import type { CategoryData } from "@/domain/CategoryData";
import type { Choice } from "@/domain/Choice";
import type { MultipleChoiceAnswer } from "@/domain/MultipleChoiceAnswer";
import type { Question } from "@/domain/Question";
import type { Questionary } from "@/domain/Questionary";
import type { TypeQuestion } from "@/domain/TypeQuestion";
import type { EncodedAnswer } from "@/domain/EncodedAnswer";
import type { Coeficient } from "@/domain/Coeficient";

export class CategoryService {
    /**
     * Récupère la répartition par catégorie
     * pour le questionnaire le plus récent d’un utilisateur donné.
     * Les réponses libres sont ajoutées à la catégorie correspondante
     * en utilisant la table `Coeficient` (value * coefficient).
     */
    static async getCategoryData(userId: number): Promise<CategoryData[]> {
        // 1️⃣ Récupérer le questionnaire le plus récent selon `dateSended`
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary, dateSended")
            .eq("idUser", userId)
            .order("dateSended", { ascending: false }) // le plus récent
            .limit(1)
            .maybeSingle<Questionary>();

        if (qError) throw qError;
        if (!questionary)
            throw new Error(`Aucun questionnaire trouvé pour l'utilisateur ${userId}.`);

        // 2️⃣ Récupérer les choix associés à ce questionnaire (peut être vide)
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer, idQuestionary")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<Choice[]>();

        if (cError) throw cError;
        // ne plus throw si choices vide — on peut avoir uniquement des réponses libres

        // 3️⃣ Récupérer toutes les réponses possibles (choix multiples)
        const { data: mcAnswersRaw, error: mError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();

        if (mError) throw mError;

        const mcMap = new Map<number, { idQuestion: number; value: number }>();
        mcAnswersRaw.forEach((mc) => {
            mcMap.set(Number(mc.idMultipleChoicesAnswer), {
                idQuestion: Number(mc.idQuestion),
                value: Number(mc.value) || 0,
            });
        });

        // 4️⃣ Récupérer les questions et les types
        const { data: questions, error: q2Error } = await supabase
            .from("Question")
            .select("idQuestion, idTypeQuestion")
            .returns<Question[]>();

        if (q2Error) throw q2Error;

        const { data: types, error: tError } = await supabase
            .from("TypeQuestion")
            .select("idTypeQuestion, name")
            .returns<TypeQuestion[]>();

        if (tError) throw tError;

        if (!questions?.length || !types?.length)
            throw new Error("Questions ou types manquants.");

        // 5️⃣ Construire la correspondance question → catégorie
        const questionToType = new Map<number, number>();
        questions.forEach((q) => {
            questionToType.set(q.idQuestion, q.idTypeQuestion);
        });

        // 6️⃣ Calculer le total par catégorie (initialisé à 0)
        const totalsByTypeId = new Map<number, number>();

        (choices ?? []).forEach((choice) => {
            const mc = mcMap.get(Number(choice.idMultipleChoicesAnswer));
            if (!mc) return;

            const typeId = questionToType.get(mc.idQuestion);
            if (!typeId) return;

            const previous = totalsByTypeId.get(typeId) ?? 0;
            totalsByTypeId.set(typeId, previous + mc.value);
        });

        // 7️⃣ Récupérer les réponses libres pour ce questionnaire
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idEncodedAnswer, idQuestion, idQuestionary, value")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<EncodedAnswer[]>();

        if (eaError) throw eaError;

        // 8️⃣ Récupérer les coefficients
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("id, idQuestion, value")
            .returns<Coeficient[]>();

        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        coeficients?.forEach((c) => {
            coefByQuestion.set(c.idQuestion, Number(c.value ?? 0));
        });

        // 9️⃣ Ajouter les contributions des réponses libres aux totaux par type
        (encodedAnswers ?? []).forEach((ea) => {
            const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
            const contrib = Number(ea.value ?? 0) * coef;
            const typeId = questionToType.get(ea.idQuestion);
            if (typeId) {
                totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + contrib);
            }
        });

        // 10️⃣ Retourner les données formatées par type
        return types.map((t) => ({
            name: t.name,
            value: totalsByTypeId.get(t.idTypeQuestion) ?? 0,
        }));
    }
}
