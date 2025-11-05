import CompanyRankingTable from "../components/Ranking/CompanyRankingTable";
import Pagination from "../components/Ranking/Pagination";
import { useMemo, useState } from "react";
import type { CompanyRank } from "../components/Ranking/types";

const PAGE_SIZE = 8;

const seedCompanies: CompanyRank[] = [
    { id: "comp1", name: "Entreprise A", totalCarbon: 2500 },
    { id: "comp2", name: "Entreprise B", totalCarbon: 1800 },
    { id: "comp3", name: "Entreprise C", totalCarbon: 3200 },
    { id: "comp4", name: "Entreprise D", totalCarbon: 1500 },
    { id: "comp5", name: "Entreprise E", totalCarbon: 2100 },
    { id: "comp6", name: "Entreprise F", totalCarbon: 2750 },
    { id: "comp7", name: "Entreprise G", totalCarbon: 1900 },
    { id: "comp8", name: "Entreprise H", totalCarbon: 2300 },
    { id: "comp9", name: "Entreprise I", totalCarbon: 3000 },
    { id: "comp10", name: "Entreprise J", totalCarbon: 1600 },
];

export default function CompanyRankingPage() {
    const [page, setPage] = useState(1);

    const sorted = useMemo(() => [...seedCompanies].sort((a, b) => a.totalCarbon - b.totalCarbon), []);

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Classement des entreprises</h1>
            <div className="bg-white shadow rounded border">
                <CompanyRankingTable rows={paginated} offset={(page - 1) * PAGE_SIZE} />
            </div>
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    {Math.min((page - 1) * PAGE_SIZE + 1, total)} - {Math.min(page * PAGE_SIZE, total)} de {total} entreprises
                </div>
                <Pagination page={page} setPage={setPage} totalPages={totalPages} />
            </div>
        </div>
    );
}
