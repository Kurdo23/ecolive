"use client";

function getXpBadge(xp: number): string {
    if (xp < 50) return "🌱";
    if (xp < 150) return "🌿";
    if (xp < 300) return "🌳";
    return "🌲";
}

type UserRank = {
    id: number; // corrigé pour correspondre à ton type réel
    username: string | null;
    xp: number | null;
    monthly_avg: number | null;
    effort: number | null;
};

export default function RankingTable({
                                         rows,
                                         offset,
                                         currentUserId,
                                     }: {
    rows: UserRank[];
    offset: number;
    currentUserId: number | null; // corrigé
}) {
    if (!rows || rows.length === 0) return <div>Aucun utilisateur à afficher.</div>;

    return (
        <table className="w-full border-collapse">
            <thead>
            <tr className="bg-gray-100">
                <th className="px-6 py-3 text-center">#</th>
                <th className="px-6 py-3 text-left">Username</th>
                <th className="px-6 py-3 text-center">Badge</th>
                <th className="px-6 py-3 text-center">Empreinte carbone</th>
                <th className="px-6 py-3 text-center">Effort</th>
            </tr>
            </thead>
            <tbody>
            {rows.map((user, idx) => (
                <tr
                    key={user.id}
                    className={`border-t ${user.id === currentUserId ? "bg-green-100" : ""}`}
                >
                    <td className="px-6 py-3 text-center">{offset + idx + 1}</td>
                    <td className="px-6 py-3 text-left">{user.username ?? "(Sans username)"}</td>
                    <td className="px-6 py-3 text-center">{getXpBadge(user.xp ?? 0)}</td>
                    <td className="px-6 py-3 text-center">
                        {user.monthly_avg !== null ? user.monthly_avg.toFixed(2) : "-"}
                    </td>
                    <td className="px-6 py-3 text-center">
                        {user.effort !== null ? user.effort.toFixed(2) : "-"}
                    </td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}