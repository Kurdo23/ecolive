import { useState, useEffect, useMemo } from "react";
import SearchBar from "../components/Ranking/SearchBar";
import TypeToggle from "../components/Ranking/TypeToggle";
import RankingTable from "../components/Ranking/RankingTable";
import CompanyRankingTable from "../components/Ranking/CompanyRankingTable";
import Pagination from "../components/Ranking/Pagination";
import { RankingService } from "@/domain/RankingService";
import type { UserRank } from "@/domain/UserRank";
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

export default function RankingPage() {
    const [view, setView] = useState<"users" | "companies">("users");
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [page, setPage] = useState(1);
    const [users, setUsers] = useState<UserRank[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const currentUserId = 3; // corrigé en number

    // Fetch users
    useEffect(() => {
        let mounted = true;
        const fetchUsers = async () => {
            try {
                const fetchedUsers = await RankingService.getUserRanks();
                const safeUsers = fetchedUsers.map(u => ({
                    ...u,
                    monthly_avg: u.monthly_avg ?? 0,
                    previous_month_avg: u.previous_month_avg ?? 0,
                }));
                if (mounted) setUsers(safeUsers);
            } catch (err: unknown) {
                if (err instanceof Error) setError(err.message);
                else setError(JSON.stringify(err));
            } finally {
                if (mounted) setLoading(false);
            }
        };
        fetchUsers();
        return () => {
            mounted = false;
        };
    }, []);

    // Filter users by query
    const filteredUsers = useMemo(() => {
        return users.filter(u =>
            (u.username ?? "").toLowerCase().includes(query.toLowerCase())
        );
    }, [users, query]);

    // Sort users
    const sortedUsers = useMemo(() => {
        const copy = [...filteredUsers];
        if (type === "co2") {
            copy.sort((a, b) => (a.monthly_avg ?? Infinity) - (b.monthly_avg ?? Infinity));
        } else {
            copy.sort(
                (a, b) =>
                    ((b.previous_month_avg ?? 0) - (b.monthly_avg ?? 0)) -
                    ((a.previous_month_avg ?? 0) - (a.monthly_avg ?? 0))
            );
        }
        return copy;
    }, [filteredUsers, type]);

    // Pagination
    const paginatedUsers = sortedUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // Companies filtering
    const filteredCompanies = useMemo(() => {
        if (!query) return seedCompanies;
        return seedCompanies.filter(c => c.name.toLowerCase().includes(query.toLowerCase()));
    }, [query]);

    const sortedCompanies = useMemo(
        () => [...filteredCompanies].sort((a, b) => a.totalCarbon - b.totalCarbon),
        [filteredCompanies]
    );

    const paginatedCompanies = sortedCompanies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const total = view === "users" ? sortedUsers.length : sortedCompanies.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    if (loading) return <div>Chargement...</div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* View switch */}
            <div className="flex gap-4 mb-4">
                <button
                    className={`px-4 py-2 rounded shadow-sm focus:outline-none focus:ring transition-colors ${
                        view === "users"
                            ? "bg-green-500 text-white hover:bg-green-600"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                    onClick={() => {
                        setView("users");
                        setPage(1);
                    }}
                >
                    Classement Utilisateurs
                </button>
                <button
                    className={`px-4 py-2 rounded shadow-sm focus:outline-none focus:ring transition-colors ${
                        view === "companies"
                            ? "bg-green-500 text-white hover:bg-green-600"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                    onClick={() => {
                        setView("companies");
                        setPage(1);
                    }}
                >
                    Classement Entreprises
                </button>
            </div>

            {/* Controls */}
            {view === "users" && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <SearchBar
                            value={query}
                            onChange={(v) => {
                                setQuery(v);
                                setPage(1); // reset pagination
                            }}
                            placeholder="Rechercher un utilisateur"
                        />
                        <TypeToggle type={type} setType={(t) => { setType(t); setPage(1); }} />
                    </div>
                </div>
            )}

            {view === "companies" && (
                <div className="flex mb-4 w-full md:w-80">
                    <SearchBar
                        value={query}
                        onChange={(v) => {
                            setQuery(v);
                            setPage(1);
                        }}
                        placeholder="Rechercher une entreprise"
                    />
                </div>
            )}

            {/* Table */}
            <div className="bg-white shadow rounded border">
                {view === "users" ? (
                    <RankingTable
                        rows={paginatedUsers}
                        offset={(page - 1) * PAGE_SIZE}
                        currentUserId={currentUserId}
                    />
                ) : (
                    <CompanyRankingTable rows={paginatedCompanies} offset={(page - 1) * PAGE_SIZE} />
                )}
            </div>

            {/* Footer / pagination */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    {Math.min((page - 1) * PAGE_SIZE + 1, total)} - {Math.min(page * PAGE_SIZE, total)} de {total}{" "}
                    {view === "users" ? "utilisateurs" : "entreprises"}
                </div>
                <Pagination page={page} setPage={setPage} totalPages={totalPages} />
            </div>
        </div>
    );
}