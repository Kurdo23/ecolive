"use client";

import { useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useQuestionarySummaryStore } from "@/store/useQuestionarySummaryStore.ts";

/**
 * Composant React pour afficher le résumé des réponses d'un utilisateur aux questionnaires.
 *
 * - Récupère les réponses via `useQuestionarySummaryStore`.
 * - Affiche les réponses sous forme de liste, avec la question et la réponse associée.
 * - Gère les états de chargement et d'erreur.
 *
 * @param userId - L'identifiant de l'utilisateur dont on souhaite afficher le résumé des réponses.
 *
 * @example
 * ```tsx
 * <QuestionarySummary userId="user_123" />
 * ```
 */
export default function QuestionarySummary({ userId }: { userId: string | null }) {
    const { answers, loading, error, fetchSummary } = useQuestionarySummaryStore();

    useEffect(() => {
        if (typeof userId === "string") {
            fetchSummary(userId);
        }
    }, [userId, fetchSummary]);

    if (loading) return <p>Chargement du résumé...</p>;
    if (error) return <p className="text-red-500">Erreur : {error}</p>;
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
