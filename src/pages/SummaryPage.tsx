/**
 * Page de résumé et validation du questionnaire utilisateur.
 *
 * Fonctionnalités principales :
 * - Affichage des onglets pour :
 *   - Résumé des réponses (`Résumé`)
 *   - Comparatif avec le précédent questionnaire (`Vue d'ensemble`)
 *   - Répartition des émissions par catégorie (`Par catégorie`)
 *   - Évolution de l'empreinte carbone (`Évolution`)
 * - Validation du questionnaire via un bouton dédié.
 * - Affichage conditionnel des onglets en fonction de la disponibilité des données comparatives.
 *
 * Hooks utilisés :
 * - `useComparisonStore` : récupère les données de comparaison entre questionnaires.
 * - `useValidateQuestionaryStore` : gère la validation du questionnaire.
 * - `useAuthStore` : récupère l'utilisateur connecté.
 *
 * Composants utilisés :
 * - `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` pour la navigation par onglets.
 * - `Card`, `CardHeader`, `CardTitle`, `CardContent` pour la mise en page.
 * - `QuestionarySummary` pour afficher le résumé des réponses.
 * - `ComparisonChart` pour visualiser les comparatifs avec l'ancien questionnaire.
 * - `CategoryChart` pour visualiser la répartition par catégorie.
 * - `EvolutionChart` pour visualiser l'évolution de l'empreinte carbone.
 *
 * Gestion des effets :
 * - `useEffect` pour récupérer les données de comparaison et l'ID du dernier questionnaire.
 * - `useEffect` pour rediriger vers le dashboard après validation réussie.
 *
 * @returns JSX de la page de résumé et validation.
 *
 * @example
 * ```tsx
 * <SummaryPage />
 * ```
 */

"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useComparisonStore } from "@/store/useComparisonStore.ts";
import { useValidateQuestionaryStore } from "@/store/useValidateQuestionaryStore";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useNavigate } from "react-router-dom";
import CategoryChart from "@/components/Dashboard/CategoryChart";
import EvolutionChart from "@/components/Dashboard/EvolutionChart";
import ComparisonChart from "@/components/Question/ComparisonChart";
import QuestionarySummary from "@/components/Question/QuestionarySummary";

export default function SummaryPage() {
    // ✅ 1. TOUS LES HOOKS EN PREMIER
    const { session, initializing } = useAuthStore();
    const { data, fetchComparisonData } = useComparisonStore();
    const { validating, validateQuestionary, reset } = useValidateQuestionaryStore();
    const [questionaryId, setQuestionaryId] = useState<number | null>(null);
    const navigate = useNavigate();

    // ✅ 2. TOUS LES useEffect AVANT LES CONDITIONS DE RETOUR
    useEffect(() => {
        reset();
    }, [reset]);

    useEffect(() => {
        // Ne rien faire si pas de session
        if (!session?.user?.id) return;

        const userId = session.user.id;

        fetchComparisonData(userId);

        const fetchQuestionaryId = async () => {
            try {
                const response = await fetch(
                    `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getLastQuestionaryId`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                        },
                        body: JSON.stringify({ userId }),
                    }
                );

                if (!response.ok) throw new Error("Impossible de récupérer le dernier questionnaire");

                const result = await response.json();
                setQuestionaryId(result.idQuestionary);
            } catch (err) {
                console.error("Erreur fetchQuestionaryId:", err);
                setQuestionaryId(null);
            }
        };

        fetchQuestionaryId();
    }, [session, fetchComparisonData]);

    // ✅ 3. MAINTENANT on peut faire les retours conditionnels
    if (initializing) return <p>Chargement...</p>;
    if (!session) return <p className="text-red-500">Utilisateur non connecté.</p>;

    const userId = session.user.id;
    const hasComparison = data.length > 0;

    const handleValidate = async () => {
        if (!questionaryId) return;
        try {
            await validateQuestionary(questionaryId);
            navigate("/dashboard");
        } catch (err) {
            console.error("Erreur lors de la validation :", err);
        }
    };

    return (
        <div className="space-y-6">
            <Tabs defaultValue="summary" className="w-full">
                <div className="flex justify-between items-center mb-4">
                    <TabsList className="grid grid-cols-4 gap-2">
                        <TabsTrigger value="summary">Résumé</TabsTrigger>
                        <TabsTrigger value="overview" disabled={!hasComparison}>
                            Vue d'ensemble
                        </TabsTrigger>
                        <TabsTrigger value="category">Par catégorie</TabsTrigger>
                        <TabsTrigger value="evolution" disabled={!hasComparison}>
                            Évolution
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex gap-2">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                        >
                            Quitter
                        </button>
                        <button
                            onClick={handleValidate}
                            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                            disabled={validating || !questionaryId}
                        >
                            {validating ? "Validation en cours..." : "Valider le questionnaire"}
                        </button>
                    </div>
                </div>

                <TabsContent value="summary">
                    <Card>
                        <CardHeader>
                            <CardTitle>Résumé du questionnaire</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <QuestionarySummary userId={userId} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="overview">
                    <ComparisonChart userId={userId} />
                </TabsContent>

                <TabsContent value="category">
                    <Card>
                        <CardHeader>
                            <CardTitle>Répartition par catégorie</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <CategoryChart userId={userId} includeSimulation={true} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="evolution">
                    <Card>
                        <CardHeader>
                            <CardTitle>Évolution</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {hasComparison ? (
                                <EvolutionChart userId={userId} includeSimulation={true} />
                            ) : (
                                <p>Données indisponibles</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}