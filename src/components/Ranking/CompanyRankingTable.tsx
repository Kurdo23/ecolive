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
        <table className="w-full border-collapse">
            <thead>
            <tr className="bg-gray-100">
                <th className="px-12 py-4 text-center w-20">#</th>
                <th className="px-12 py-4 text-center min-w-[300px]">Entreprise</th>
                <th className="px-12 py-4 text-center min-w-[300px]">Empreinte carbone totale</th>
            </tr>
            </thead>
            <tbody>
            {rows.map((company, idx) => (
                <tr key={company.id} className="border-t hover:bg-gray-50">
                    <td className="px-12 py-4 text-center">{offset + idx + 1}</td>
                    <td className="px-12 py-4 text-center">{company.name}</td>
                    <td className="px-12 py-4 text-center">{fmt(company.totalCarbon)}</td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}