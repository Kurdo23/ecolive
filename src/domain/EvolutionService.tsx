// src/domain/EvolutionService.ts
import { supabase } from "@/api/supabaseClient";
import type { Choice } from "@/domain/Interfaces/Choice.ts";
import type { MultipleChoiceAnswer } from "@/domain/Interfaces/MultipleChoiceAnswer.ts";
import type { Question } from "@/domain/Interfaces/Question.ts";
import type { Questionary } from "@/domain/Interfaces/Questionary.ts";
import type { EncodedAnswer } from "@/domain/Interfaces/EncodedAnswer.ts";
import type { Coeficient } from "@/domain/Interfaces/Coeficient.ts";

export interface EvolutionPoint {
    date: string;       // ex: "2025-11" ou "Mars 2025"
    empreinte: number;  // total tCO₂
}

export class EvolutionService {
    static async getEvolutionData(userId: string): Promise<EvolutionPoint[]> {
        // 1️⃣ Récupérer tous les questionnaires de l'utilisateur
        const { data: questionaries, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary, dateSended")
            .eq("idUser", userId) // UUID maintenant
            .order("dateSended", { ascending: true })
            .returns<Questionary[]>();

        if (qError) throw qError;
        if (!questionaries?.length) {
            throw new Error(`Aucun questionnaire trouvé pour l'utilisateur ${userId}.`);
        }

        // 2️⃣ Récupérer toutes les réponses possibles (choix multiples)
        const { data: mcAnswers, error: mcError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();

        if (mcError) throw mcError;

        const mcMap = new Map<string, MultipleChoiceAnswer>();
        (mcAnswers ?? []).forEach((mc) => mcMap.set(String(mc.idMultipleChoicesAnswer), mc));

        // 3️⃣ Récupérer les questions (garder idTypeQuestion si besoin futur)
        const {error: q2Error } = await supabase
            .from("Question")
            .select("idQuestion, idTypeQuestion")
            .returns<Question[]>();

        if (q2Error) throw q2Error;

        // 4️⃣ Récupérer les coefficients (une seule fois) pour les réponses libres
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("id, idQuestion, value")
            .returns<Coeficient[]>();

        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        (coeficients ?? []).forEach((c) => coefByQuestion.set(c.idQuestion, Number(c.value ?? 0)));

        // 5️⃣ Pour chaque questionnaire, sommer choix multiples + réponses libres
        const evolution: EvolutionPoint[] = [];

        for (const q of questionaries) {
            // choix pour ce questionnaire (peut être vide)
            const { data: choices, error: cError } = await supabase
                .from("Choice")
                .select("idChoice, idMultipleChoicesAnswer, idQuestionary")
                .eq("idQuestionary", q.idQuestionary)
                .returns<Choice[]>();

            if (cError) throw cError;

            let total = 0;

            // contributions des choix multiples
            (choices ?? []).forEach((choice) => {
                const mc = mcMap.get(String(choice.idMultipleChoicesAnswer));
                if (mc && !isNaN(Number(mc.value))) {
                    total += Number(mc.value);
                }
            });

            // réponses libres pour ce questionnaire
            const { data: encodedAnswers, error: eaError } = await supabase
                .from("EncodedAnswer")
                .select("idEncodedAnswer, idQuestion, idQuestionary, value")
                .eq("idQuestionary", q.idQuestionary)
                .returns<EncodedAnswer[]>();

            if (eaError) throw eaError;

            // contributions des réponses libres (value * coefficient)
            (encodedAnswers ?? []).forEach((ea) => {
                const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
                total += Number(ea.value ?? 0) * coef;
            });

            const date = new Date(q.dateSended);
            const mois = date.toLocaleString("fr-FR", { month: "short" });
            const label = `${mois} ${date.getFullYear()}`;

            evolution.push({
                date: label,
                empreinte: Number(total.toFixed(2)),
            });
        }

        return evolution;
    }
}
