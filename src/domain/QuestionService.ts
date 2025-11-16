"use client";

import { supabase } from "@/api/supabaseClient";

export const QuestionService = {
    async getAllQuestionsWithAnswers() {
        const { data, error } = await supabase
            .from("Question")
            .select(`
        idQuestion,
        description,
        TypeQuestion:TypeQuestion(name),
        MultipleChoicesAnswer:MultipleChoicesAnswer(idMultipleChoicesAnswer, name, value)
      `);

        if (error) {
            console.error("Erreur lors de la récupération des questions :", error);
            throw error;
        }

        return data;
    },
};