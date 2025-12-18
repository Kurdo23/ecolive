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
 * - `useLastQuestionaryStore` : récupère l'ID du dernier questionnaire.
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

import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useComparisonStore } from "@/store/useComparisonStore.ts";
import { useValidateQuestionaryStore } from "@/store/useValidateQuestionaryStore";
import { useLastQuestionaryStore } from "@/store/useLastQuestionaryStore";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useNavigate } from "react-router-dom";
import CategoryChart from "@/components/Dashboard/CategoryChart";
import EvolutionChart from "@/components/Dashboard/EvolutionChart";
import ComparisonChart from "@/components/Question/ComparisonChart";
import QuestionarySummary from "@/components/Question/QuestionarySummary";
import { resetDashboardStores } from "@/utils/resetDashboardStores";
import {useSession, useUserId} from "@/hooks/useAuth.ts";


export default function SummaryPage() {
    const userId = useUserId();
    const session = useSession();
    const isSessionExist = useAuthStore((state) => state.checkSessionExist);
    const { data, fetchComparisonData } = useComparisonStore();
    const { validating, validateQuestionary, reset: resetValidation } = useValidateQuestionaryStore();
    const { questionaryId, fetchLastQuestionaryId, reset: resetQuestionary } = useLastQuestionaryStore();
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("summary");

    const tabs = [
        { value: "summary", label: "Résumé", disabled: false },
        { value: "overview", label: "Vue d'ensemble", disabled: !data.length },
        { value: "category", label: "Par catégorie", disabled: false },
        { value: "evolution", label: "Évolution", disabled: !data.length },
    ];

    useEffect(() => {
        resetValidation();
        resetQuestionary();
    }, [resetValidation, resetQuestionary]);

    useEffect(() => {
        if (!isSessionExist) return;

        if (typeof userId === "string") {
            fetchComparisonData(userId);
        }
        if (typeof userId === "string") {
            fetchLastQuestionaryId(userId);
        }
    }, [session, fetchComparisonData, fetchLastQuestionaryId]);

    if (!session) return <p className="text-red-500">Utilisateur non connecté.</p>;

    const hasComparison = data.length > 0;

    const handleValidate = async () => {
        if (!questionaryId) return;
        try {
            await validateQuestionary(questionaryId);
            resetDashboardStores();
            navigate("/dashboard");
        } catch (err) {
            console.error("Erreur lors de la validation :", err);
        }
    };

    return (
        <div className="space-y-6 p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
                    {/* Version mobile : Select dropdown */}
                    <div className="block md:hidden w-full">
                        <select
                            value={activeTab}
                            onChange={(e) => setActiveTab(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                            {tabs.map((tab) => (
                                <option
                                    key={tab.value}
                                    value={tab.value}
                                    disabled={tab.disabled}
                                >
                                    {tab.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Version desktop : Tabs horizontales */}
                    <TabsList className="hidden md:grid grid-cols-4 gap-2">
                        <TabsTrigger value="summary">Résumé</TabsTrigger>
                        <TabsTrigger value="overview" disabled={!hasComparison}>
                            Vue d'ensemble
                        </TabsTrigger>
                        <TabsTrigger value="category">Par catégorie</TabsTrigger>
                        <TabsTrigger value="evolution" disabled={!hasComparison}>
                            Évolution
                        </TabsTrigger>
                    </TabsList>

                    <div className="flex gap-2 flex-wrap md:flex-nowrap">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="flex-1 md:flex-none px-4 md:px-6 py-2 md:py-3 rounded-xl font-medium text-sm md:text-base shadow-md transition-all duration-200 bg-white text-gray-700 hover:bg-gray-50 hover:shadow-lg"
                        >
                            Quitter
                        </button>
                        <button
                            onClick={handleValidate}
                            className="flex-1 md:flex-none px-4 md:px-6 py-2 md:py-3 rounded-xl font-medium text-sm md:text-base shadow-md transition-all duration-200 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 hover:shadow-lg transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            disabled={validating || !questionaryId}
                        >
                            {validating ? "Validation..." : "Valider"}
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