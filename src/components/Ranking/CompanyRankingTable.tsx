"use client";

type CompanyRank = {
    id: number;
    name: string;
    totalCarbon?: number | null;
};

const fmt = (n?: number | null) => (typeof n === "number" ? n.toFixed(0) : "—");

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