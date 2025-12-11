"use client";

import { useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEvolutionStore } from "@/store/useEvolutionStore.ts";
import type { EvolutionChartProps } from "@/domain/interfaces/EvolutionChartProps.ts";

/**
 * Composant React affichant un graphique d'évolution de l'empreinte carbone d'un utilisateur.
 *
 * Utilise le store `useEvolutionStore` pour récupérer les données d'évolution
 * et les afficher dans un graphique linéaire interactif avec Recharts.
 *
 * Gère les états de chargement, d'erreur et l'absence de données.
 *
 * @param userId - L'identifiant unique de l'utilisateur pour lequel afficher le graphique
 * @param includeSimulation - Si `true`, inclut les données issues de simulations (par défaut `false`)
 *
 * @example
 * ```tsx
 * <EvolutionChart userId="user_123" includeSimulation={true} />
 * ```
 */
export default function EvolutionChart({ userId, includeSimulation = false }: EvolutionChartProps) {
    const { data, loading, error, fetchEvolutionData } = useEvolutionStore();

    useEffect(() => {
        if (typeof userId === "string") {
            fetchEvolutionData(userId, includeSimulation);
        }
    }, [fetchEvolutionData, userId, includeSimulation]);

    if (loading) return <p>Chargement du graphique...</p>;
    if (error) return <p>Erreur : {error}</p>;
    if (data.length === 0) return <p>Aucune donnée disponible.</p>;

    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
                <XAxis dataKey="date" reversed={true}/>
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="empreinte" stroke="#8884d8" />
            </LineChart>
        </ResponsiveContainer>
    );
}
