"use client";

import { useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEvolutionStore } from "@/store/useEvolutionStore.tsx";

interface EvolutionChartProps {
    userId: string; // UUID de l'utilisateur
}

export default function EvolutionChart({ userId }: EvolutionChartProps) {
    const { data, loading, error, fetchEvolutionData } = useEvolutionStore();

    // Charger les données pour l'utilisateur passé en prop
    useEffect(() => {
        fetchEvolutionData(userId);
    }, [fetchEvolutionData, userId]);

    if (loading) return <div>Chargement du graphique...</div>;
    if (error) return <div className="text-red-500">Erreur : {error}</div>;
    if (data.length === 0) return <div>Aucune donnée disponible.</div>;

    return (
        <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line
                        type="monotone"
                        dataKey="empreinte"
                        stroke="#2E8B57"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
