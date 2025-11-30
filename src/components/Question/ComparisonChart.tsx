
import { useEffect } from "react";
import { useComparisonStore } from "@/store/useComparisonStore.ts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ComparisonChart({ userId }: { userId: string }) {
    const { data, loading, error, fetchComparisonData } = useComparisonStore();

    useEffect(() => {
        fetchComparisonData(userId);
    }, [userId, fetchComparisonData]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Comparatif avec le précédent questionnaire</CardTitle>
            </CardHeader>
            <CardContent style={{ width: "100%", height: 400 }}>
                {loading && <p>Chargement des données...</p>}
                {error && <p className="text-red-500">Erreur : {error}</p>}
                {!loading && data.length === 0 && <p>Données indisponibles</p>}
                {!loading && data.length > 0 && (
                    <ResponsiveContainer>
                        <BarChart data={data}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="actuel" fill="#8884d8" name="Actuel" />
                            <Bar dataKey="precedent" fill="#82ca9d" name="Précédent" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </CardContent>
        </Card>
    );
}
