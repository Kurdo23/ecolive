
"use client";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import CategoryChart from "@/components/Dashboard/CategoryChart";
import EvolutionChart from "@/components/Dashboard/EvolutionChart";
import ComparisonChart from "@/components/Question/ComparisonChart";
import QuestionarySummary from "@/components/Question/QuestionarySummary";
import { useComparisonStore } from "@/store/useComparisonStore";
import { useEffect, useState } from "react";
import { supabase } from "@/api/supabaseClient";
import { useNavigate } from "react-router-dom";

interface SummaryPageProps {
    userId: string;
}

export default function SummaryPage({ userId }: SummaryPageProps) {
    const { data, fetchComparisonData } = useComparisonStore();
    const [validating, setValidating] = useState(false);
    const [questionaryId, setQuestionaryId] = useState<number | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchComparisonData(userId);

        // ✅ Récupérer l'ID du dernier questionnaire pour la validation
        const fetchQuestionaryId = async () => {
            const { data: questionary, error } = await supabase
                .from("Questionary")
                .select("idQuestionary")
                .eq("idUser", userId)
                .order("dateSended", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (!error && questionary) {
                setQuestionaryId(questionary.idQuestionary);
            }
        };

        fetchQuestionaryId();
    }, [userId, fetchComparisonData]);

    const hasComparison = data.length > 0;

    const handleValidate = async () => {
        if (!questionaryId) return;
        setValidating(true);
        try {
            const { error } = await supabase
                .from("Questionary")
                .update({ isSimulation: false })
                .eq("idQuestionary", questionaryId);

            if (error) throw error;

            // ✅ Redirection vers le dashboard
            navigate("/dashboard");
        } catch (err) {
            console.error("❌ Erreur lors de la validation :", err);
        } finally {
            setValidating(false);
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Votre empreinte carbone</h1>
                {/* ✅ Bouton Valider */}
                <button
                    onClick={handleValidate}
                    disabled={validating}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                    {validating ? "Validation en cours..." : "Valider le questionnaire"}
                </button>
            </div>

            <p className="mb-4 text-gray-600">
                Voici un récapitulatif de votre questionnaire et son évolution.
            </p>

            <Tabs defaultValue="resume" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="resume">Résumé</TabsTrigger>
                    {hasComparison && <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>}
                    <TabsTrigger value="category">Par catégorie</TabsTrigger>
                    {hasComparison && <TabsTrigger value="evolution">Évolution</TabsTrigger>}
                </TabsList>

                {/* ✅ Onglet Résumé */}
                <TabsContent value="resume">
                    <QuestionarySummary userId={userId} />
                </TabsContent>

                {/* ✅ Vue d'ensemble */}
                {hasComparison && (
                    <TabsContent value="overview">
                        <ComparisonChart data={data} />
                    </TabsContent>
                )}

                {/* ✅ Répartition par catégorie */}
                <TabsContent value="category">
                    <CategoryChart userId={userId} />
                </TabsContent>

                {/* ✅ Évolution */}
                {hasComparison && (
                    <TabsContent value="evolution">
                        <EvolutionChart userId={userId} />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    );
}
