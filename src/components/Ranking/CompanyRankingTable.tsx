"use client";

import type { CompanyRank } from "@/domain/types/CompanyRank.ts";

/**
 * Formate un nombre pour l'affichage, ou affiche "—" si la valeur est absente.
 * @param n - Nombre à formater
 * @returns La valeur arrondie en chaîne ou "—" si null/undefined
 */
const fmt = (n?: number | null) => (typeof n === "number" ? n.toFixed(0) : "—");

/**
 * Composant React pour afficher un tableau de classement des entreprises.
 *
 * Affiche la position, le nom de l'entreprise et son empreinte carbone totale.
 * Peut gérer un décalage `offset` pour ajuster la numérotation (utile pour la pagination).
 *
 * @param rows - Tableau des entreprises à afficher, de type `CompanyRank`.
 * @param offset - Décalage pour le numéro de rang (par défaut 0).
 *
 * @example
 * ```tsx
 * <CompanyRankingTable rows={companyData} offset={10} />
 * ```
 */
export default function CompanyRankingTable({
                                                rows,
                                                offset = 0,
                                            }: {
    rows: CompanyRank[];
    offset?: number;
}) {
    if (!rows || rows.length === 0) return <div className="text-gray-500 text-center py-8">Aucune entreprise certifiée à afficher.</div>;

    const topThree = offset === 0 ? rows.slice(0, 3) : [];
    const remaining = offset === 0 ? rows.slice(3) : rows;

    const getMedalIcon = (rank: number) => {
        if (rank === 1) return "🥇";
        if (rank === 2) return "🥈";
        if (rank === 3) return "🥉";
        return null;
    };

    const getPodiumGradient = (rank: number) => {
        if (rank === 1) return "from-yellow-100 via-yellow-50 to-yellow-100 border-yellow-300";
        if (rank === 2) return "from-gray-100 via-gray-50 to-gray-100 border-gray-300";
        if (rank === 3) return "from-orange-100 via-orange-50 to-orange-100 border-orange-300";
        return "";
    };

    return (
        <div className="space-y-6 p-6">
            {topThree.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {topThree.map((company, idx) => {
                        const rank = offset + idx + 1;
                        return (
                            <div
                                key={company.id}
                                className={`relative bg-gradient-to-br ${getPodiumGradient(rank)} border-2 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
                            >
                                <div className="flex flex-col items-center text-center space-y-3">
                                    <div className="text-5xl">{getMedalIcon(rank)}</div>
                                    <div className="text-3xl font-bold text-gray-800">#{rank}</div>
                                    <div className="text-xl font-semibold text-gray-800">
                                        {company.name}
                                    </div>
                                    <div className="w-full pt-4 border-t border-gray-300">
                                        <div className="text-sm text-gray-600 mb-1">Empreinte carbone totale</div>
                                        <div className="text-2xl font-bold text-gray-900">
                                            {fmt(company.totalCarbon)} <span className="text-base text-gray-600">kg CO2</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="space-y-3">
                {remaining.map((company, idx) => {
                    const rank = offset + (topThree.length > 0 ? 3 : 0) + idx + 1;
                    return (
                        <div
                            key={company.id}
                            className="bg-white rounded-xl border-2 border-gray-200 p-4 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200"
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <div className="text-2xl font-bold text-gray-400 w-12 text-center shrink-0">
                                        #{rank}
                                    </div>
                                    <div className="text-lg font-medium text-gray-800 truncate">
                                        {company.name}
                                    </div>
                                </div>

                                <div className="text-center shrink-0">
                                    <div className="text-xs text-gray-500 mb-1">CO2 total</div>
                                    <div className="font-semibold text-gray-900">
                                        {fmt(company.totalCarbon)} <span className="text-xs text-gray-500">kg</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
