// src/components/Ranking/CompanyRankingTable.tsx
import type { CompanyRank } from "./types";

const fmt = (n?: number | null) => (typeof n === "number" ? n.toFixed(0) : "—");

export default function CompanyRankingTable({
                                                rows,
                                                offset = 0,
                                            }: {
    rows: CompanyRank[];
    offset?: number;
}) {
    return (
        <table className="min-w-full divide-y">
            <thead>
            <tr className="bg-white">
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-12">#</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500">Entreprise</th>
                <th className="px-6 py-4 text-left text-sm text-gray-500 w-56">Empreinte carbone totale</th>
            </tr>
            </thead>
            <tbody className="bg-white divide-y">
            {rows.map((r, idx) => (
                <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">{offset + idx + 1}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{r.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{fmt(r.totalCarbon)}</td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}
