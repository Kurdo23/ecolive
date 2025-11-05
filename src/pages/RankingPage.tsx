import SearchBar from "../components/Ranking/SearchBar";
import TypeToggle from "../components/Ranking/TypeToggle";
import CommunitySelector from "../components/Ranking/CommunitySelector";
import RankingTable from "../components/Ranking/RankingTable";
import CompanyRankingTable from "../components/Ranking/CompanyRankingTable";
import Pagination from "../components/Ranking/Pagination";
import { seedUsers, seedCommunities } from "../components/Ranking/data";
import type { UserRank, CompanyRank } from "../components/Ranking/types";
import { useMemo, useState } from "react";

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

export default function RankingPage() {
    const [view, setView] = useState<"users" | "companies">("users");
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [community, setCommunity] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const users: UserRank[] = seedUsers;
    const communities = seedCommunities;

    // Filter & sort users
    const filteredUsers = useMemo(() => {
        return users.filter(u => {
            const byCommunity = community ? u.community_id === community : true;
            const matchesQuery = !query || (u.name ?? "").toLowerCase().includes(query.toLowerCase()) || (u.email ?? "").toLowerCase().includes(query.toLowerCase());
            return byCommunity && matchesQuery;
        });
    }, [users, community, query]);

    const sortedUsers = useMemo(() => {
        const copy = [...filteredUsers];
        if (type === "co2") {
            copy.sort((a, b) => (a.monthly_avg ?? Infinity) - (b.monthly_avg ?? Infinity));
        } else {
            copy.sort((a, b) => ((b.previous_month_avg ?? 0) - (b.monthly_avg ?? 0)) - ((a.previous_month_avg ?? 0) - (a.monthly_avg ?? 0)));
        }
        return copy;
    }, [filteredUsers, type]);

    const paginatedUsers = sortedUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // Filter & sort companies
    const filteredCompanies = useMemo(() => {
        if (!query) return seedCompanies;
        return seedCompanies.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
    }, [query]);

    const sortedCompanies = useMemo(() => [...filteredCompanies].sort((a, b) => a.totalCarbon - b.totalCarbon), [filteredCompanies]);
    const paginatedCompanies = sortedCompanies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const currentUserId = "u3";
    const total = view === "users" ? sortedUsers.length : sortedCompanies.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* View switch */}
            <div className="flex gap-4 mb-4">
                <button
                    className={`px-4 py-2 rounded shadow-sm focus:outline-none focus:ring transition-colors
            ${view === "users" ? "bg-green-500 text-white hover:bg-green-600" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
                    onClick={() => { setView("users"); setPage(1); }}
                >
                    Classement Utilisateurs
                </button>
                <button
                    className={`px-4 py-2 rounded shadow-sm focus:outline-none focus:ring transition-colors
            ${view === "companies" ? "bg-green-500 text-white hover:bg-green-600" : "bg-gray-200 text-gray-800 hover:bg-gray-300"}`}
                    onClick={() => { setView("companies"); setPage(1); }}
                >
                    Classement Entreprises
                </button>
            </div>

            {/* Top controls */}
            {view === "users" && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <SearchBar value={query} onChange={setQuery} placeholder="Rechercher un utilisateur" />
                        <TypeToggle type={type} setType={(t) => { setType(t); setPage(1); }} />
                    </div>
                    <div className="flex items-center gap-4">
                        <CommunitySelector communities={communities} value={community} onChange={(c) => { setCommunity(c); setPage(1); }} />
                    </div>
                </div>
            )}

            {/* Search bar for companies */}
            {view === "companies" && (
                <div className="flex mb-4 w-full md:w-80">
                    <SearchBar value={query} onChange={setQuery} placeholder="Rechercher une entreprise" />
                </div>
            )}

            {/* Table */}
            <div className="bg-white shadow rounded border">
                {view === "users" ? (
                    <RankingTable rows={paginatedUsers} offset={(page - 1) * PAGE_SIZE} currentUserId={currentUserId} />
                ) : (
                    <CompanyRankingTable rows={paginatedCompanies} offset={(page - 1) * PAGE_SIZE} />
                )}
            </div>

            {/* Footer / pagination */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    {Math.min((page - 1) * PAGE_SIZE + 1, total)} - {Math.min(page * PAGE_SIZE, total)} de {total} {view === "users" ? "utilisateurs" : "entreprises"}
                </div>
                <Pagination page={page} setPage={setPage} totalPages={totalPages} />
            </div>
        </div>
    );
}
