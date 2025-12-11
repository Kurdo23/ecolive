"use client";

import type { UserRank } from "@/domain/interfaces/UserRank.ts";

//TODO : mettre les vraies valeurs d'XP pour les badges

/**
 * Retourne un badge emoji correspondant au niveau d'expérience (XP) d'un utilisateur.
 *
 * 🌱 : XP < 50
 * 🌿 : 50 ≤ XP < 150
 * 🌳 : 150 ≤ XP < 300
 * 🌲 : XP ≥ 300
 *
 * @param xp - Le nombre de points d'expérience de l'utilisateur
 * @returns Un emoji représentant le badge
 */
function getXpBadge(xp: number): string {
    if (xp < 50) return "🌱";
    if (xp < 150) return "🌿";
    if (xp < 300) return "🌳";
    return "🌲";
}

/**
 * Tableau de classement des utilisateurs.
 *
 * Affiche le rang, le nom d'utilisateur, le badge XP, l'empreinte carbone moyenne mensuelle
 * et l'effort de chaque utilisateur. La ligne de l'utilisateur courant est mise en évidence.
 *
 * @param rows - Liste des utilisateurs à afficher, de type `UserRank[]`
 * @param offset - Décalage pour le numéro de rang (utile pour la pagination)
 * @param currentUserId - L'ID de l'utilisateur courant pour le mettre en surbrillance
 *
 * @example
 * ```tsx
 * <RankingTable
 *    rows={users}
 *    offset={0}
 *    currentUserId={sessionUserId}
 * />
 * ```
 */
export default function RankingTable({
                                         rows,
                                         offset,
                                         currentUserId,
                                     }: {
    rows: UserRank[];
    offset: number;
    currentUserId: string | null;
}) {
    if (!rows || rows.length === 0) return <div>Aucun utilisateur à afficher.</div>;

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 text-left">
                <thead className="bg-gray-100">
                <tr>
                    <th className="px-4 py-2 border">#</th>
                    <th className="px-4 py-2 border">Username</th>
                    <th className="px-4 py-2 border">Badge</th>
                    <th className="px-4 py-2 border">Empreinte carbone</th>
                    <th className="px-4 py-2 border">Effort</th>
                </tr>
                </thead>
                <tbody>
                {rows.map((user, idx) => (
                    <tr
                        key={user.id}
                        className={`hover:bg-gray-50 ${
                            user.id === currentUserId ? "bg-green-100 font-bold" : ""
                        }`}
                    >
                        <td className="px-4 py-2 border">{offset + idx + 1}</td>
                        <td className="px-4 py-2 border">{user.username ?? "(Sans username)"}</td>
                        <td className="px-4 py-2 border">{getXpBadge(user.xp ?? 0)}</td>
                        <td className="px-4 py-2 border">
                            {user.monthly_avg !== null ? user.monthly_avg.toFixed(2) : "-"}
                        </td>
                        <td className="px-4 py-2 border">
                            {user.effort !== null ? user.effort.toFixed(2) : "-"}
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
