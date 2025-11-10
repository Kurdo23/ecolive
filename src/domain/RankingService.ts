import { supabase } from "@/api/supabaseClient";
import type { UserRank } from "@/domain/UserRank";
import type { EncodedAnswer } from "@/domain/EncodedAnswer";
import type { Coeficient } from "@/domain/Coeficient";
import type { Choice } from "@/domain/Choice";
import type { MultipleChoiceAnswer } from "@/domain/MultipleChoiceAnswer";

export class RankingService {
    static async getUserRanks(): Promise<UserRank[]> {
        console.log("Start fetching users");
        const { data: users, error: userError } = await supabase
            .from("User")
            .select("idUser, username, xp"); // récupère username et xp
        if (userError) throw userError;
        if (!users || users.length === 0) return [];
        console.log("Users fetched:", users);

        const { data: questions, error: qError } = await supabase
            .from("Question")
            .select("idQuestion, idTypeQuestion");
        if (qError) throw qError;

        const questionToType = new Map<number, number>();
        questions?.forEach((q) => questionToType.set(q.idQuestion, q.idTypeQuestion));

        const userRanks: UserRank[] = [];

        for (const u of users) {
            console.log("Fetching questionnaires for user:", u.idUser);

            const { data: questionnaires } = await supabase
                .from("Questionary")
                .select("idQuestionary, dateSended")
                .eq("idUser", u.idUser)
                .order("dateSended", { ascending: false })
                .limit(2);

            let monthly_avg: number | null = null;
            let previous_month_avg: number | null = null;
            let effort: number = 0;

            if (questionnaires && questionnaires.length > 0) {
                // Dernier questionnaire
                monthly_avg = await RankingService.computeCarbon(questionnaires[0].idQuestionary);

                if (questionnaires.length > 1) {
                    // Avant-dernier questionnaire
                    previous_month_avg = await RankingService.computeCarbon(questionnaires[1].idQuestionary);
                    effort = monthly_avg - previous_month_avg; // différence
                } else {
                    previous_month_avg = 0;
                    effort = 0; // un seul questionnaire => effort = 0
                }
            }

            userRanks.push({
                id: u.idUser.toString(),
                username: u.username ?? "(Sans username)",
                xp: u.xp ?? 0,
                monthly_avg,
                previous_month_avg,
                effort,
            });

        }

        console.log("All users processed", userRanks);
        return userRanks;
    }

    private static async computeCarbon(questionaryId: number): Promise<number> {
        let total = 0;

        // 1️⃣ Récupérer les choix multiples
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idChoice, idMultipleChoicesAnswer")
            .eq("idQuestionary", questionaryId)
            .returns<Choice[]>();
        if (cError) throw cError;

        const { data: mcAnswers, error: mcError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, idQuestion, value")
            .returns<MultipleChoiceAnswer[]>();
        if (mcError) throw mcError;

        const mcMap = new Map<number, MultipleChoiceAnswer>();
        mcAnswers?.forEach((mc) => mcMap.set(mc.idMultipleChoicesAnswer, mc));

        (choices ?? []).forEach((c) => {
            const mc = mcMap.get(c.idMultipleChoicesAnswer);
            if (!mc) return;
            total += Number(mc.value ?? 0);
        });

        // 2️⃣ Récupérer les réponses libres
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idQuestion, value")
            .eq("idQuestionary", questionaryId)
            .returns<EncodedAnswer[]>();
        if (eaError) throw eaError;

        // 3️⃣ Récupérer les coefficients
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("idQuestion, value")
            .returns<Coeficient[]>();
        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        coeficients?.forEach((c) => coefByQuestion.set(c.idQuestion, Number(c.value ?? 0)));

        // 4️⃣ Ajouter les réponses libres pondérées par coefficient
        (encodedAnswers ?? []).forEach((ea) => {
            const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
            total += Number(ea.value ?? 0) * coef;
        });

        return total;
    }
}
