
import { useEffect } from "react";
import { useComparisonStore } from "@/store/useComparisonStore";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function ComparisonChart({ userId }: { userId: string }) {
    const { data, loading, error, fetchComparisonData } = useComparisonStore();

    useEffect(() => {
        fetchComparisonData(userId);
    }, [userId, fetchComparisonData]);

    if (loading) return null; // On masque pendant le chargement
    if (error) return null;   // On masque en cas d'erreur
    if (data.length === 0) return null; // On masque si pas de comparatif

    return (
        <Card>
            <CardHeader>
                <CardTitle>Comparatif avec le précédent questionnaire</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="actuel" fill="#4CAF50" name="Actuel" />
                            <Bar dataKey="precedent" fill="#82E0AA" name="Précédent" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    );
}
