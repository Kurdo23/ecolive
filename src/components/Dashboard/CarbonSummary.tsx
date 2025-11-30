"use client";
import { useEffect } from "react";
import { useCarbonStore } from "@/store/useCarbonStore.tsx";

interface CarbonSummaryProps {
    userId: string;
    includeSimulation?: boolean; // ⬅️ Nouveau boolean
}

export default function CarbonSummary({ userId, includeSimulation = false }: CarbonSummaryProps) {
    const { categories, loading, error, fetchCarbonSummary } = useCarbonStore();

    useEffect(() => {
        // ⬅️ On passe le booléen au store
        fetchCarbonSummary(userId, includeSimulation);
    }, [fetchCarbonSummary, userId, includeSimulation]);

    if (loading) return <div className="text-center">Chargement...</div>;
    if (error) return <div className="text-red-500 text-center">Erreur : {error}</div>;
    if (categories.length === 0) return <div className="text-center">Aucune donnée disponible.</div>;

    const total = categories.reduce((sum, c) => sum + c.value, 0);

    return (
        <div className="flex flex-col items-center justify-center space-y-4">
            <div className="text-3xl font-bold text-green-700 text-center">
                {total.toFixed(2)} tCO₂/mois
            </div>
            <ul className="list-disc list-inside text-center">
                {categories.map((c) => (
                    <li key={c.name}>
                        {c.name}: {c.value.toFixed(2)} tCO₂
                    </li>
                ))}
            </ul>
        </div>
    );
}
