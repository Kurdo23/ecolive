import { supabase } from "@/api/supabaseClient";
import type { CompanyRank } from "@/domain/Interfaces/CompanyRank.ts";

export class CompanyRankingService {
    /**
     * Récupère toutes les entreprises certifiées et calcule leur empreinte carbone
     * en additionnant celle de leurs membres.
     */
    static async getCertifiedCompanies(): Promise<CompanyRank[]> {

        const { data: groups, error } = await supabase
            .from("Group")
            .select("idGroup, name, isCertified")
            .eq("isCertified", true);

        if (error) {
            console.error("❌ [CompanyRankingService] Error fetching groups:", error.message);
            throw error;
        }
        if (!groups || groups.length === 0) {
            console.warn("⚠️ [CompanyRankingService] No certified companies found.");
            return [];
        }


        const companies: CompanyRank[] = [];

        for (const g of groups) {

            const { data: members, error: memberError } = await supabase
                .from("GroupMember")
                .select("idUser")
                .eq("idGroup", g.idGroup);

            if (memberError) {
                console.error(`❌ [CompanyRankingService] Error fetching members for group ${g.idGroup}:`, memberError.message);
                continue;
            }


            let totalCarbon = 0;

            for (const m of members ?? []) {
                if (!m.idUser || m.idUser === "null") {
                    console.warn(`⚠️ [CompanyRankingService] Skipping member with invalid idUser in group ${g.idGroup}`, m);
                    continue;
                }

                try {
                    const userCarbon = await CompanyRankingService.computeUserCarbon(m.idUser);
                    totalCarbon += userCarbon;
                } catch (err) {
                    console.error(`❌ [CompanyRankingService] Error computing carbon for user ${m.idUser}:`, err);
                }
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
    private static async computeUserCarbon(userId: string | null): Promise<number> {

        if (!userId || userId === "null") {
            console.warn(`⚠️ [computeUserCarbon] Invalid userId (${userId}), skipping.`);
            return 0;
        }

        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .select("idQuestionary")
            .eq("idUser", userId)
            .order("dateSended", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (qError) {
            console.error(`❌ [computeUserCarbon] Error fetching questionnaire for userId=${userId}:`, qError.message);
            throw qError;
        }
        if (!questionary) {
            console.warn(`⚠️ [computeUserCarbon] No questionnaire found for userId=${userId}`);
            return 0;
        }

        const questionaryId = questionary.idQuestionary;

        let total = 0;

        // Fetch choices
        const { data: choices, error: cError } = await supabase
            .from("Choice")
            .select("idMultipleChoicesAnswer")
            .eq("idQuestionary", questionaryId);
        if (cError) throw cError;

        // Fetch multiple choice answers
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

        // Fetch encoded answers
        const { data: encodedAnswers, error: eaError } = await supabase
            .from("EncodedAnswer")
            .select("idQuestion, value")
            .eq("idQuestionary", questionaryId);
        if (eaError) throw eaError;

        // Fetch coefficients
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