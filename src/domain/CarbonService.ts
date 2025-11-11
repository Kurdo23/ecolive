// typescript
import { supabase } from "@/api/supabaseClient";
import type { CategoryData } from "@/domain/CategoryData";
import type { Choice } from "@/domain/Choice";
import type { MultipleChoiceAnswer } from "@/domain/MultipleChoiceAnswer";
import type { Question } from "@/domain/Question";
import type { Questionary } from "@/domain/Questionary";
import type { TypeQuestion } from "@/domain/TypeQuestion";
import type { EncodedAnswer } from "@/domain/EncodedAnswer";
import type { Coeficient } from "@/domain/Coeficient";

export class CarbonService {
    /**
     * Récupère l'empreinte carbone totale et par catégorie
     * pour le questionnaire le plus récent d'un utilisateur donné.
     * Les réponses libres sont ajoutées au total de la catégorie
     * correspondant à la question (value * coeficient).
     */
    static async getCarbonSummary(userId: number): Promise<CategoryData[]> {
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary, dateSended")
            .eq("idUser", userId)
            .order("dateSended", { ascending: false })
            .limit(1)
            .maybeSingle<Questionary>();

        if (qError) throw qError;
        if (!questionary) throw new Error(`Aucun questionnaire trouvé pour l'utilisateur ${userId}.`);

        // choix (peut être vide si seules des questions libres existent)
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer, idQuestionary")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<Choice[]>();

        if (cError) throw cError;

        const { data: mcAnswersRaw, error: mError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();

        if (mError) throw mError;

        const mcMap = new Map<number, MultipleChoiceAnswer>();
        mcAnswersRaw.forEach((mc) => mcMap.set(Number(mc.idMultipleChoicesAnswer), mc));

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

        // mapping question -> type
        const questionToType = new Map<number, number>();
        questions.forEach((q) => questionToType.set(q.idQuestion, q.idTypeQuestion));

        // totals par type (initialisé avec 0 si aucune valeur)
        const totalsByTypeId = new Map<number, number>();

        (choices ?? []).forEach((c) => {
            const mc = mcMap.get(c.idMultipleChoicesAnswer);
            if (!mc) return;
            const typeId = questionToType.get(mc.idQuestion);
            if (!typeId) return;
            const value = Number(mc.value ?? 0);
            totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + value);
        });

        // réponses libres pour ce questionnaire
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idEncodedAnswer, idQuestion, idQuestionary, value")
            .eq("idQuestionary", questionary.idQuestionary)
            .returns<EncodedAnswer[]>();

        if (eaError) throw eaError;

        // coeficients
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("id, idQuestion, value")
            .returns<Coeficient[]>();

        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        coeficients?.forEach((c) => coefByQuestion.set(c.idQuestion, Number(c.value ?? 0)));

        // ajouter les contributions des réponses libres aux totals par type
        (encodedAnswers ?? []).forEach((ea) => {
            const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
            const contrib = Number(ea.value ?? 0) * coef;
            const typeId = questionToType.get(ea.idQuestion);
            if (typeId) {
                totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + contrib);
            }
        });

        // construire le résultat final (une entrée par type)
        const result: CategoryData[] = types.map((t) => ({
            name: t.name,
            value: totalsByTypeId.get(t.idTypeQuestion) ?? 0,
        }));

        return result;
    }
}
