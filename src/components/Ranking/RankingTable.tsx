"use client";

import { useEffect } from "react";
import { useRankingStore } from "@/store/useRankingStore";

function getXpBadge(xp: number): string {
    if (xp < 50) return "🌱";
    if (xp < 150) return "🌿";
    if (xp < 300) return "🌳";
    return "🌲";
}

export default function RankingTable({ currentUserId }: { currentUserId: string | null }) {
    const { users, loading, error, fetchUserRanks } = useRankingStore();

    useEffect(() => {
        fetchUserRanks();
    }, [fetchUserRanks]);

    if (loading) return <div>Chargement du classement...</div>;
    if (error) return <div className="text-red-500">Erreur : {error}</div>;
    if (!users || users.length === 0) return <div>Aucun utilisateur à afficher.</div>;

    return (
        <table className="min-w-full divide-y">
            <thead>
            <tr className="bg-white">
                <th className="px-4 py-2">#</th>
                <th className="px-4 py-2">Username</th>
                <th className="px-4 py-2">Badge</th>
                <th className="px-4 py-2">Empreinte carbone</th>
                <th className="px-4 py-2">Effort</th>
            </tr>
            </thead>
            <tbody>
            {users.map((user, idx) => (
                <tr key={user.id} className={user.id === Number(currentUserId) ? "bg-green-50" : ""}>
                    <td className="px-4 py-2">{idx + 1}</td>
                    <td className="px-4 py-2">{user.username ?? "(Sans username)"}</td>
                    <td className="px-4 py-2 text-center">{getXpBadge(user.xp ?? 0)}</td>
                    <td className="px-4 py-2">
                        {user.monthly_avg !== null ? user.monthly_avg.toFixed(2) : "-"}
                    </td>
                    <td className="px-4 py-2">
                        {user.effort !== null ? user.effort.toFixed(2) : "-"}
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}
