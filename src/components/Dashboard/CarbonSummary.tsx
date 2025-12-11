"use client";

import { useEffect } from "react";
import { useCarbonStore } from "@/store/useCarbonStore.ts";
import type { CarbonSummaryProps } from "@/domain/interfaces/CarbonSummaryProps.ts";

/**
 * Composant React affichant le résumé carbone d'un utilisateur.
 *
 * Ce composant utilise le store `useCarbonStore` pour récupérer et afficher
 * les émissions carbone par catégorie. Il gère également l'état de chargement
 * et les erreurs.
 *
 * @param userId - L'identifiant unique de l'utilisateur pour lequel afficher le résumé carbone
 * @param includeSimulation - Si `true`, inclut les données issues des simulations dans le résumé (par défaut `false`)
 *
 * @example
 * ```tsx
 * <CarbonSummary userId="user_123" includeSimulation={true} />
 * ```
 */
export default function CarbonSummary({ userId, includeSimulation = false }: CarbonSummaryProps) {
    const { categories, loading, error, fetchCarbonSummary } = useCarbonStore();

    useEffect(() => {
        fetchCarbonSummary(userId, includeSimulation);
    }, [fetchCarbonSummary, userId, includeSimulation]);

    if (loading) return <div className="text-center">Chargement...</div>;
    if (error) return <div className="text-red-500 text-center">Erreur : {error}</div>;
    if (categories.length === 0) return <div className="text-center">Aucune donnée disponible.</div>;

    const total = categories.reduce((sum, c) => sum + c.value, 0);

    return (
        <div className="flex flex-col items-center justify-center space-y-4">
            <div className="text-3xl font-bold text-green-700 text-center">
                {total.toFixed(2)} kgCO₂/mois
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
