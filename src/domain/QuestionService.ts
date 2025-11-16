"use client";

import { supabase } from "@/api/supabaseClient";

export const QuestionService = {
    async getAllQuestions() {
        const { data, error } = await supabase
            .from("Question")
            .select(`
        idQuestion,
        description,
        TypeQuestion:TypeQuestion(name)
      `);

        if (error) {
            console.error("Erreur lors de la récupération des questions :", error);
            throw error;
        }

        return data;
    },
};