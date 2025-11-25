
"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import CategoryChart from "@/components/Dashboard/CategoryChart";
import ComparisonChart from "@/components/Question/ComparisonChart";
import { useComparisonStore } from "@/store/useComparisonStore";
import { useEffect } from "react";
import EvolutionChart from "@/components/Dashboard/EvolutionChart.tsx";

interface SummaryPageProps {
    userId: string;
}

export default function SummaryPage({ userId }: SummaryPageProps) {
    const { data, fetchComparisonData } = useComparisonStore();

    useEffect(() => {
        fetchComparisonData(userId);
    }, [userId, fetchComparisonData]);

    const hasComparison = data.length > 0;

    return (
        <div className="container mx-auto p-6 space-y-8">
            <h1 className="text-3xl font-bold">Votre empreinte carbone</h1>
            <p className="text-muted-foreground">
                Voici un récapitulatif de votre questionnaire et son évolution.
            </p>

            <Tabs defaultValue={hasComparison ? "overview" : "categories"} className="space-y-6">
                <TabsList>
                    {/* Masquer Vue d'ensemble si pas de comparatif */}
                    {hasComparison && <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>}
                    <TabsTrigger value="categories">Par catégorie</TabsTrigger>
                    {/* Masquer Évolution si pas de comparatif */}
                    {hasComparison && <TabsTrigger value="evolution">Évolution</TabsTrigger>}
                </TabsList>

                {/* Vue d'ensemble */}
                {hasComparison && (
                    <TabsContent value="overview">
                        <ComparisonChart userId={userId} />
                    </TabsContent>
                )}

                {/* Répartition par catégorie */}
                <TabsContent value="categories">
                    <Card>
                        <CardHeader>
                            <CardTitle>Répartition par catégorie</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="h-72">
                                <CategoryChart userId={userId} />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Évolution */}

                {hasComparison && (
                    <TabsContent value="evolution">
                        <Card>
                            <CardHeader>
                                <CardTitle>Évolution dans le temps</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="h-72">
                                    <EvolutionChart userId={userId} />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}

            </Tabs>
        </div>
    );
}
