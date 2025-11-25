
"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { supabase } from "@/api/supabaseClient";

interface Question {
    idQuestion: number;
    description: string;
    MultipleChoicesAnswer?: { idMultipleChoicesAnswer: number; name: string }[];
}

interface AnswerSummary {
    question: string;
    answer: string;
}

export default function QuestionarySummary({ userId }: { userId: string }) {
    const [answers, setAnswers] = useState<AnswerSummary[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            setLoading(true);
            try {
                // 1️⃣ Récupérer le dernier questionnaire
                const { data: questionary, error: qError } = await supabase
                    .from("Questionary")
                    .select("idQuestionary")
                    .eq("idUser", userId)
                    .order("dateSended", { ascending: false })
                    .limit(1)
                    .maybeSingle();

                if (qError) throw qError;
                if (!questionary) {
                    setAnswers([]);
                    setLoading(false);
                    return;
                }

                const questionaryId = questionary.idQuestionary;

                // 2️⃣ Récupérer toutes les questions avec leurs choix
                const { data: questions, error: questionsError } = await supabase
                    .from("Question")
                    .select("idQuestion, description, MultipleChoicesAnswer(idMultipleChoicesAnswer, name)")
                    .order("idQuestion");

                if (questionsError) throw questionsError;

                // 3️⃣ Récupérer les réponses multiples (Choice)
                const { data: choices, error: choicesError } = await supabase
                    .from("Choice")
                    .select("idMultipleChoicesAnswer")
                    .eq("idQuestionary", questionaryId);

                if (choicesError) throw choicesError;

                // 4️⃣ Récupérer les réponses libres (EncodedAnswer)
                const { data: encodedAnswers, error: encodedError } = await supabase
                    .from("EncodedAnswer")
                    .select("idQuestion, value")
                    .eq("idQuestionary", questionaryId);

                if (encodedError) throw encodedError;

                // 5️⃣ Construire le résumé
                const summary: AnswerSummary[] = questions.map((q) => {
                    // Vérifier si réponse multiple
                    const choice = choices.find((c) =>
                        q.MultipleChoicesAnswer?.some((m) => m.idMultipleChoicesAnswer === c.idMultipleChoicesAnswer)
                    );
                    if (choice) {
                        const selected = q.MultipleChoicesAnswer?.find(
                            (m) => m.idMultipleChoicesAnswer === choice.idMultipleChoicesAnswer
                        );
                        return { question: q.description, answer: selected?.name ?? "Non répondu" };
                    }

                    // Vérifier si réponse libre
                    const encoded = encodedAnswers.find((ea) => ea.idQuestion === q.idQuestion);
                    if (encoded) {
                        return { question: q.description, answer: String(encoded.value) };
                    }

                    return { question: q.description, answer: "Non répondu" };
                });

                setAnswers(summary);
            } catch (err) {
                console.error("Erreur lors du chargement du résumé:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSummary();
    }, [userId]);

    if (loading) return <p>Chargement du résumé...</p>;
    if (answers.length === 0) return <p>Aucune réponse disponible.</p>;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Résumé de vos réponses</CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {answers.map((a, i) => (
                        <li key={i} className="border-b pb-2">
                            <p className="font-semibold">{a.question}</p>
                            <p className="text-muted-foreground">{a.answer}</p>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
    );
}
