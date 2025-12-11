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
    if (!rows || rows.length === 0) return <div>Aucune entreprise certifiée à afficher.</div>;

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 text-left">
                <thead className="bg-gray-100">
                <tr>
                    <th className="px-4 py-2 border">#</th>
                    <th className="px-4 py-2 border">Entreprise</th>
                    <th className="px-4 py-2 border">Empreinte carbone totale</th>
                </tr>
                </thead>
                <tbody>
                {rows.map((company, idx) => (
                    <tr key={company.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2 border">{offset + idx + 1}</td>
                        <td className="px-4 py-2 border">{company.name}</td>
                        <td className="px-4 py-2 border">{fmt(company.totalCarbon)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
