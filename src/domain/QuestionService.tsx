"use client";

import { supabase } from "@/api/supabaseClient.ts";

//TODO : corriger les données de la db : questions problématiques indentifiées (non exaustif) : Je travaille dans un secteur qui contribue à, Je suis, J’achète de l’électroménager, J’utilise des outils électriques X heures par mois, Je télécharge de gros fichiers X fois par semaine, Je garde mes appareils électroniques en moyenne

export const QuestionService = {
    async getAllQuestionsWithDependencies() {
        const { data, error } = await supabase
            .from("Question")
            .select(`
        idQuestion,
        description,
        TypeQuestion!inner(name),
        MultipleChoicesAnswer(idMultipleChoicesAnswer, name, value),
        questiondependency:questiondependency!questiondependency_question_fkey(
          idparentquestion,
          freetextcondition(expectedValue),
          multiplechoicecondition(expectedchoice)
        )
      `);

        if (error) {
            console.error("❌ Erreur lors de la récupération des questions avec dépendances :", error);
            throw error;
        }

        // ✅ Tests pour vérifier la structure
        console.log("✅ Nombre de questions récupérées :", data?.length ?? 0);

        if (data && data.length > 0) {
            console.log("✅ Exemple de question :", JSON.stringify(data[0], null, 2));

            // Vérifier si TypeQuestion est présent
            if (data[0].TypeQuestion && data[0].TypeQuestion.name) {
                console.log("✅ Catégorie trouvée :", data[0].TypeQuestion.name);
            } else {
                console.warn("⚠️ TypeQuestion est vide ou mal structuré !");
            }

            // Vérifier si MultipleChoicesAnswer est présent
            if (data[0].MultipleChoicesAnswer && data[0].MultipleChoicesAnswer.length > 0) {
                console.log("✅ Réponses multiples trouvées :", data[0].MultipleChoicesAnswer.length);
            } else {
                console.warn("⚠️ Pas de réponses multiples pour la première question !");
            }
        } else {
            console.warn("⚠️ Aucune question récupérée !");
        }

        return data;
    }
};