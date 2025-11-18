import { supabase } from "@/api/supabaseClient";
import type { UserRank } from "@/domain/Interfaces/UserRank.ts";
import type { Choice } from "@/domain/Interfaces/Choice.ts";
import type { MultipleChoiceAnswer } from "@/domain/Interfaces/MultipleChoiceAnswer.ts";
import type { Question } from "@/domain/Interfaces/Question.ts";
import type { TypeQuestion } from "@/domain/Interfaces/TypeQuestion.ts";
import type { EncodedAnswer } from "@/domain/Interfaces/EncodedAnswer.ts";
import type { Coeficient } from "@/domain/Interfaces/Coeficient.ts";
//TODO: prendre le questionnaire du mois précédent pour le calcul de l'effort

export class RankingService {
    static async getUserRanks(): Promise<UserRank[]> {
        const { data: users, error: userError } = await supabase
            .from("User")
            .select("idUser, username, xp");
        if (userError) throw userError;
        if (!users || users.length === 0) return [];

        const userRanks: UserRank[] = [];

        for (const u of users) {
            if (!u.idUser) continue;

            // Récupérer les 2 derniers questionnaires
            const { data: questionnaires, error: qError } = await supabase
                .from("Questionary")
                .select("idQuestionary, dateSended")
                .eq("idUser", u.idUser)
                .order("dateSended", { ascending: false })
                .limit(2);

            if (qError) throw qError;

            let monthly_avg: number | null = null;
            let previous_month_avg: number | null = null;
            let effort: number | null = null;

            if (questionnaires && questionnaires.length > 0) {
                monthly_avg = await RankingService.computeCarbon(questionnaires[0].idQuestionary);

                if (questionnaires.length > 1) {
                    previous_month_avg = await RankingService.computeCarbon(questionnaires[1].idQuestionary);
                    effort = monthly_avg - previous_month_avg;
                } else {
                    previous_month_avg = 0;
                    effort = 0;
                }
            }

            userRanks.push({
                id: u.idUser,
                username: u.username ?? "(Sans username)",
                xp: u.xp ?? 0,
                monthly_avg,
                previous_month_avg,
                effort,
            });
        }

        return userRanks;
    }

    private static async computeCarbon(questionaryId: number): Promise<number> {
        let total = 0;

        // Fetch choices
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer")
            .eq("idQuestionary", questionaryId)
            .returns<Choice[]>();
        if (cError) throw cError;

        // Fetch multiple choice answers
        const { data: mcAnswersRaw, error: mError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();
        if (mError) throw mError;

        const mcMap = new Map<string, MultipleChoiceAnswer>();
        mcAnswersRaw.forEach((mc) => mcMap.set(String(mc.idMultipleChoicesAnswer), mc));

        // Fetch questions
        const { data: questions, error: q2Error } = await supabase
            .from("Question")
            .select("idQuestion, idTypeQuestion")
            .returns<Question[]>();
        if (q2Error) throw q2Error;

        // Fetch types
        const {error: tError } = await supabase
            .from("TypeQuestion")
            .select("idTypeQuestion, name")
            .returns<TypeQuestion[]>();
        if (tError) throw tError;

        const questionToType = new Map<number, number>();
        questions.forEach((q) => questionToType.set(q.idQuestion, q.idTypeQuestion));

        const totalsByTypeId = new Map<number, number>();

        (choices ?? []).forEach((c) => {
            const mc = mcMap.get(String(c.idMultipleChoicesAnswer));
            if (!mc) return;
            const typeId = questionToType.get(mc.idQuestion);
            if (!typeId) return;
            const value = Number(mc.value ?? 0);
            totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + value);
        });

        // Fetch encoded answers
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idEncodedAnswer, idQuestion, idQuestionary, value")
            .eq("idQuestionary", questionaryId)
            .returns<EncodedAnswer[]>();
        if (eaError) throw eaError;

        // Fetch coefficients
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("id, idQuestion, value")
            .returns<Coeficient[]>();
        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        coeficients?.forEach((c) => coefByQuestion.set(c.idQuestion, Number(c.value ?? 0)));

        (encodedAnswers ?? []).forEach((ea) => {
            const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
            const contrib = Number(ea.value ?? 0) * coef;
            const typeId = questionToType.get(ea.idQuestion);
            if (typeId) {
                totalsByTypeId.set(typeId, (totalsByTypeId.get(typeId) ?? 0) + contrib);
            }
        });

        totalsByTypeId.forEach((val) => (total += val));

        return total;
    }
}
