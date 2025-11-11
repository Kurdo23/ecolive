import { supabase } from "@/api/supabaseClient";
import type { CompanyRank } from "@/domain/CompanyRank";


export class CompanyRankingService {
    /**
     * Récupère toutes les entreprises certifiées et calcule leur empreinte carbone
     * en additionnant celle de leurs membres.
     */
    static async getCertifiedCompanies(): Promise<CompanyRank[]> {
        console.log("Fetching certified companies...");
        const { data: groups, error } = await supabase
            .from("Group")
            .select("idGroup, name, isCertified")
            .eq("isCertified", true);

        if (error) throw error;
        if (!groups || groups.length === 0) return [];

        const companies: CompanyRank[] = [];

        for (const g of groups) {
            // Récupérer les membres du groupe
            const { data: members, error: memberError } = await supabase
                .from("GroupMember")
                .select("idUser")
                .eq("idGroup", g.idGroup);

            if (memberError) throw memberError;

            let totalCarbon = 0;

            // Calculer l'empreinte carbone pour chaque membre
            for (const m of members ?? []) {
                const userCarbon = await CompanyRankingService.computeUserCarbon(m.idUser);
                totalCarbon += userCarbon;
            }

            companies.push({
                id: g.idGroup,
                name: g.name,
                totalCarbon,
            });
        }

        return companies;
    }

    /**
     * Calcule l'empreinte carbone d'un utilisateur en se basant sur son dernier questionnaire.
     */
    private static async computeUserCarbon(userId: number): Promise<number> {
        let total = 0;

        // Récupérer le dernier questionnaire
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary")
            .eq("idUser", userId)
            .order("dateSended", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (qError) throw qError;
        if (!questionary) return 0;

        const questionaryId = questionary.idQuestionary;

        // Récupérer les choix multiples
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idMultipleChoicesAnswer")
            .eq("idQuestionary", questionaryId);

        if (cError) throw cError;

        const { data: mcAnswers, error: mcError } = await supabase
            .from("MultipleChoicesAnswer")
            .select("idMultipleChoicesAnswer, value");

        if (mcError) throw mcError;

        const mcMap = new Map<number, number>();
        mcAnswers?.forEach((mc) => mcMap.set(mc.idMultipleChoicesAnswer, Number(mc.value ?? 0)));

        (choices ?? []).forEach((c) => {
            const val = mcMap.get(c.idMultipleChoicesAnswer);
            if (val) total += val;
        });

        // Récupérer les réponses libres
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idQuestion, value")
            .eq("idQuestionary", questionaryId);

        if (eaError) throw eaError;

        // Récupérer les coefficients
        const { data: coeficients, error: coefError } = await supabase
            .from("Coeficient")
            .select("idQuestion, value");

        if (coefError) throw coefError;

        const coefByQuestion = new Map<number, number>();
        coeficients?.forEach((c) => coefByQuestion.set(c.idQuestion, Number(c.value ?? 0)));

        (encodedAnswers ?? []).forEach((ea) => {
            const coef = coefByQuestion.get(ea.idQuestion) ?? 0;
            total += Number(ea.value ?? 0) * coef;
        });

        return total;
    }
}