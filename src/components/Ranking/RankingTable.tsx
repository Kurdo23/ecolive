import { Link } from "react-router-dom";
import type { UserRank } from "./types";

const fmt = (n?: number | null) => (typeof n === "number" ? n.toFixed(0) : "—");

export default function RankingTable({
                                         rows,
                                         offset = 0,
                                         currentUserId,
                                     }: {
    rows: UserRank[];
    offset?: number;
    currentUserId: string | null;
}) {
    return (
        <table className="min-w-full divide-y">
            <thead>
            <tr className="bg-white">
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-12">#</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500">Nom de l'utilisateur</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-56">Empreinte carbone mensuelle</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-32">Effort</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-56">Badge</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-28"></th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y">
            {rows.map((r, idx) => {
                const rank = offset + idx + 1;
                const isCurrent = r.id === currentUserId;
                const badge = (() => {
                    if ((r.monthly_avg ?? Infinity) < 260) return "🌳 Arbre";
                    if ((r.monthly_avg ?? Infinity) < 350) return "🌿 Plante";
                    return "🪴 Terreau";
                })();

                // Calcul de l'effort : réduction de CO2
                const effort = r.previous_month_avg && r.monthly_avg
                    ? r.previous_month_avg - r.monthly_avg
                    : null;

                return (
                    <tr key={r.id} className={`${isCurrent ? "bg-green-50 font-medium" : "hover:bg-gray-50"}`}>
                        <td className="px-6 py-4">{rank}</td>
                        <td className="px-6 py-4">
                            <Link to={`/profile/${r.id}`} className="text-sm text-gray-800 hover:text-green-600">
                                {r.name ?? r.email ?? "(Utilisateur)"}
                            </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{fmt(r.monthly_avg)}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{fmt(effort)}</td>
                        <td className="px-6 py-4 text-sm">{badge}</td>
                        <td className="px-6 py-4">
                            <Link to={`/profile/${r.id}`}>
                                <button className="px-3 py-1 rounded-md bg-green-500 text-white text-sm hover:bg-green-600 transition">
                                    Détails
                                </button>
                            </Link>
                        </td>
                    </tr>
                );
            })}
            </tbody>
        </table>
    );
}
