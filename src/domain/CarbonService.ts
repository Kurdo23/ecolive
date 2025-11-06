import { supabase } from "@/api/supabaseClient";
import type {CategoryData} from "@/domain/CategoryData";
import type {Choice} from "@/domain/Choice";
import type {MultipleChoiceAnswer} from "@/domain/MultipleChoiceAnswer";
import type {Question} from "@/domain/Question";
import type {Questionary} from "@/domain/Questionary";
import type {TypeQuestion} from "@/domain/TypeQuestion";

export class CarbonService {
    /**
     * Récupère l'empreinte carbone totale et par catégorie pour un utilisateur donné
     */
    static async getCarbonSummary(userId: number): Promise<CategoryData[]> {
        // 1️⃣ Récupération du questionnaire
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary")
            .eq("idUser", userId)
            .maybeSingle<Questionary>();

        if (qError) throw qError;
        if (!questionary) throw new Error(`Aucun questionnaire trouvé pour l'utilisateur ${userId}.`);

        // 2️⃣ Récupération des choix (réponses encodées)
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer, idQuestionary")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<Choice[]>();

        if (cError) throw cError;
        if (!choices?.length) throw new Error("Aucune réponse encodée trouvée.");

        // 3️⃣ Récupération des réponses possibles
        const { data: mcAnswersRaw, error: mError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();

        if (mError) throw mError;

        const mcMap = new Map<number, MultipleChoiceAnswer>();
        mcAnswersRaw.forEach((mc) => {
            mcMap.set(Number(mc.idMultipleChoicesAnswer), mc);
        });

        // 4️⃣ Récupération des questions et types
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

        // 5️⃣ Mapping question → type
        const questionToType = new Map<number, number>();
        questions.forEach((q) => {
            questionToType.set(q.idQuestion, q.idTypeQuestion);
        });

        // 6️⃣ Calcul total par type
        const totalsByTypeId = new Map<number, number>();

        choices.forEach((c) => {
            const mc = mcMap.get(c.idMultipleChoicesAnswer);
            if (!mc) return;

            const typeId = questionToType.get(mc.idQuestion);
            if (!typeId) return;

            const value = Number(mc.value ?? 0);
            totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + value);
        });

        // 7️⃣ Construction du résultat final
        return types.map((t) => ({
            name: t.name,
            value: totalsByTypeId.get(t.idTypeQuestion) ?? 0,
        }));
    }
}
