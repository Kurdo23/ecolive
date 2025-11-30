
"use client";
import { useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEvolutionStore } from "@/store/useEvolutionStore.ts";
import type {EvolutionChartProps} from "@/domain/interfaces/EvolutionChartProps.ts";

export default function EvolutionChart({ userId, includeSimulation = false }: EvolutionChartProps) {
    const { data, loading, error, fetchEvolutionData } = useEvolutionStore();

    useEffect(() => {
        fetchEvolutionData(userId, includeSimulation);
    }, [fetchEvolutionData, userId, includeSimulation]);

    if (loading) return <p>Chargement du graphique...</p>;
    if (error) return <p>Erreur : {error}</p>;
    if (data.length === 0) return <p>Aucune donnée disponible.</p>;

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="empreinte" stroke="#8884d8" />
            </LineChart>
        </ResponsiveContainer>
    );
}
