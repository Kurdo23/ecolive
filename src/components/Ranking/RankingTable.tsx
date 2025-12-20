"use client";

import { useNavigate } from "react-router-dom";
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
                                         hasSearchQuery = false,
                                     }: {
    rows: UserRank[];
    offset: number;
    currentUserId: string | null;
    hasSearchQuery?: boolean;
}) {
    const navigate = useNavigate();

    if (!rows || rows.length === 0) return <div className="text-gray-500 text-center py-8">Aucun utilisateur à afficher.</div>;

    // Ne pas afficher le podium lors d'une recherche
    const showPodium = !hasSearchQuery && offset === 0;
    const topThree = showPodium ? rows.slice(0, 3) : [];
    const remaining = showPodium ? rows.slice(3) : rows;

    const handleUserClick = (userId: string) => {
        // Pour l'instant, navigue vers /profil (affiche le profil de l'utilisateur connecté)
        // TODO: Créer une route /user/:id pour voir le profil d'autres utilisateurs
        if (userId === currentUserId) {
            navigate("/profil");
        }
    };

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
                    {topThree.map((user, idx) => {
                        const rank = user.rank ?? (offset + idx + 1);
                        const isCurrentUser = user.id === currentUserId;
                        return (
                            <div
                                key={user.id}
                                onClick={() => handleUserClick(user.id)}
                                className={`relative bg-gradient-to-br ${getPodiumGradient(rank)} border-2 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
                                    isCurrentUser ? "ring-4 ring-green-400 cursor-pointer" : ""
                                }`}
                            >
                                <div className="flex flex-col items-center text-center space-y-3">
                                    <div className="text-5xl">{getMedalIcon(rank)}</div>
                                    <div className="text-3xl font-bold text-gray-800">#{rank}</div>
                                    <div className="flex items-center gap-2">
                                        <div className="text-2xl">{getXpBadge(user.xp ?? 0)}</div>
                                        <div className={`text-xl font-semibold ${isCurrentUser ? "text-green-700" : "text-gray-800"}`}>
                                            {user.username ?? "(Sans username)"}
                                        </div>
                                    </div>
                                    <div className="w-full pt-4 border-t border-gray-300 space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">CO2 moy.</span>
                                            <span className="font-semibold text-gray-900">
                                                {user.monthly_avg !== null ? user.monthly_avg.toFixed(2) : "-"} kg
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600">Effort</span>
                                            <span className="font-semibold text-green-600">
                                                {user.effort !== null ? user.effort.toFixed(2) : "-"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="space-y-3">
                {remaining.map((user, idx) => {
                    // Vérifier si c'est un séparateur
                    const isSeparator = (user as any).isSeparator === true;

                    if (isSeparator) {
                        return (
                            <div
                                key={user.id}
                                className="text-center py-4"
                            >
                                <div className="text-3xl font-bold text-gray-400">...</div>
                            </div>
                        );
                    }

                    const rank = user.rank ?? (offset + (topThree.length > 0 ? 3 : 0) + idx + 1);
                    const isCurrentUser = user.id === currentUserId;
                    return (
                        <div
                            key={user.id}
                            onClick={() => handleUserClick(user.id)}
                            className={`bg-white rounded-xl border-2 p-4 shadow-sm hover:shadow-md transition-all duration-200 ${
                                isCurrentUser
                                    ? "border-green-400 bg-green-50 shadow-green-100 cursor-pointer"
                                    : "border-gray-200 hover:border-gray-300"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    <div className={`text-2xl font-bold ${isCurrentUser ? "text-green-600" : "text-gray-400"} w-12 text-center shrink-0`}>
                                        #{rank}
                                    </div>
                                    <div className="text-3xl shrink-0">{getXpBadge(user.xp ?? 0)}</div>
                                    <div className={`text-lg font-medium truncate ${isCurrentUser ? "text-green-700" : "text-gray-800"}`}>
                                        {user.username ?? "(Sans username)"}
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 shrink-0">
                                    <div className="text-center">
                                        <div className="text-xs text-gray-500 mb-1">CO2 moy.</div>
                                        <div className="font-semibold text-gray-900">
                                            {user.monthly_avg !== null ? user.monthly_avg.toFixed(2) : "-"} <span className="text-xs text-gray-500">kg</span>
                                        </div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-xs text-gray-500 mb-1">Effort</div>
                                        <div className="font-semibold text-green-600">
                                            {user.effort !== null ? user.effort.toFixed(2) : "-"}
                                        </div>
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
