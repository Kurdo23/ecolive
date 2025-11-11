"use client";
import { useEffect } from "react";
import { useCarbonStore } from "@/store/useCarbonStore";

export default function CarbonSummary() {
    const { categories, loading, error, fetchCarbonSummary } = useCarbonStore();

    useEffect(() => {
        fetchCarbonSummary(1); // 👈 id utilisateur à récupérer dynamiquement plus tard
    }, [fetchCarbonSummary]);

    if (loading) return <div>Chargement...</div>;
    if (error) return <div className="text-red-500">Erreur : {error}</div>;
    if (categories.length === 0) return <div>Aucune donnée disponible.</div>;

    const total = categories.reduce((sum, c) => sum + c.value, 0);

    return (
        <div>
            <div className="text-3xl font-bold text-green-700">{total.toFixed(2)} tCO₂/mois</div>
            <ul>
                {categories.map((c) => (
                    <li key={c.name}>
                        {c.name}: {c.value.toFixed(2)} tCO₂
                    </li>
                ))}
            </ul>
        </div>
    );
}
