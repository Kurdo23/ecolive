import { supabase } from "@/api/supabaseClient";
import type { CategoryData } from "@/domain/CategoryData";
import type { Choice } from "@/domain/Choice";
import type { MultipleChoiceAnswer } from "@/domain/MultipleChoiceAnswer";
import type { Question } from "@/domain/Question";
import type { Questionary } from "@/domain/Questionary";
import type { TypeQuestion } from "@/domain/TypeQuestion";

export class CategoryService {
    static async getCategoryData(userId: number): Promise<CategoryData[]> {
        // 1️⃣ Récupérer le questionnaire
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary")
            .eq("idUser", userId)
            .maybeSingle<Questionary>();

        if (qError) throw qError;
        if (!questionary) throw new Error(`Aucun questionnaire trouvé pour l'utilisateur ${userId}.`);

        // 2️⃣ Récupérer les choix
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer, idQuestionary")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<Choice[]>();

        if (cError) throw cError;
        if (!choices?.length) throw new Error("Aucune réponse encodée trouvée.");

        // 3️⃣ Récupérer les réponses possibles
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

        // 4️⃣ Récupérer questions & types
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

        const questionToType = new Map<number, number>();
        questions.forEach((q) => {
            questionToType.set(q.idQuestion, q.idTypeQuestion);
        });

        // 5️⃣ Calcul des totaux par catégorie
        const totalsByTypeId = new Map<number, number>();
        choices.forEach((ea) => {
            const mc = mcMap.get(Number(ea.idMultipleChoicesAnswer));
            if (!mc) return;

            const typeId = questionToType.get(mc.idQuestion);
            if (!typeId) return;

            const prev = totalsByTypeId.get(typeId) ?? 0;
            totalsByTypeId.set(typeId, prev + mc.value);
        });

        // 6️⃣ Retourner les résultats formatés
        return types.map((t) => ({
            name: t.name,
            value: totalsByTypeId.get(t.idTypeQuestion) ?? 0,
        }));
    }
}
