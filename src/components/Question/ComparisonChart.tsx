import { useEffect } from "react";
import { useComparisonStore } from "@/store/useComparisonStore.ts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

/**
 * Composant React affichant un graphique comparatif des données actuelles
 * par rapport au précédent questionnaire pour un utilisateur.
 *
 * Utilise le store `useComparisonStore` pour récupérer les données de comparaison
 * et les afficher dans un graphique à barres interactif avec Recharts.
 *
 * Gère les états de chargement, d'erreur et l'absence de données.
 *
 * @param userId - L'identifiant unique de l'utilisateur pour lequel afficher le comparatif
 *
 * @example
 * ```tsx
 * <ComparisonChart userId="user_123" />
 * ```
 */
export default function ComparisonChart({ userId }: { userId: string | null }) {
    const { data, loading, error, fetchComparisonData } = useComparisonStore();

    useEffect(() => {
        if (typeof userId === "string") {
            fetchComparisonData(userId);
        }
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
