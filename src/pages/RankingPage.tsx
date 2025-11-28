
"use client";
import { useState, useMemo, useEffect } from "react";
import SearchBar from "../components/Ranking/SearchBar";
import TypeToggle from "../components/Ranking/TypeToggle";
import RankingTable from "../components/Ranking/RankingTable";
import CompanyRankingTable from "../components/Ranking/CompanyRankingTable";
import Pagination from "../components/Ranking/Pagination";
import { useRankingStore } from "@/store/useRankingStore"; // ✅ Store pour utilisateurs
import { useCompanyRankingStore } from "@/store/useCompanyRankingStore.tsx"; // ✅ Store pour entreprises

const PAGE_SIZE = 8;

export default function RankingPage() {
    const [view, setView] = useState<"users" | "companies">("users");
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [page, setPage] = useState(1);
    const currentUserId = "78273e1f-25d9-4d5f-b9a6-48a577c1bc19"; // Exemple

    // ✅ Récupération via Zustand
    const { users, loading, error, fetchUserRanks } = useRankingStore();
    const { companies, loading: companyLoading, error: companyError, fetchCompanies } =
        useCompanyRankingStore();

    useEffect(() => {
        fetchUserRanks(); // ✅ Appel du store pour utilisateurs
        fetchCompanies(); // ✅ Appel du store pour entreprises
    }, [fetchUserRanks, fetchCompanies]);

    // ✅ Filtrage et tri des utilisateurs
    const filteredUsers = useMemo(() => {
        return users.filter((u) =>
            (u.username ?? "").toLowerCase().includes(query.toLowerCase())
        );
    }, [users, query]);

    const sortedUsers = useMemo(() => {
        const copy = [...filteredUsers];
        if (type === "co2") {
            copy.sort((a, b) => (a.monthly_avg ?? Infinity) - (b.monthly_avg ?? Infinity));
        } else {
            copy.sort((a, b) => (b.effort ?? 0) - (a.effort ?? 0)); // ✅ Effort décroissant
        }
        return copy;
    }, [filteredUsers, type]);

    const paginatedUsers = sortedUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // ✅ Filtrage et tri des entreprises
    const filteredCompanies = useMemo(() => {
        return companies.filter((c) =>
            c.name.toLowerCase().includes(query.toLowerCase())
        );
    }, [companies, query]);

    const sortedCompanies = useMemo(
        () => [...filteredCompanies].sort((a, b) => (a.totalCarbon ?? 0) - (b.totalCarbon ?? 0)),
        [filteredCompanies]
    );

    const paginatedCompanies = sortedCompanies.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const total = view === "users" ? sortedUsers.length : sortedCompanies.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

    if (loading || companyLoading) return <div>Chargement...</div>;
    if (error || companyError) return <div className="text-red-500">{error ?? companyError}</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* ✅ Boutons de bascule */}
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

            {/* ✅ Barre de recherche et filtre */}
            {view === "users" && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <SearchBar
                            value={query}
                            onChange={(v) => {
                                setQuery(v);
                                setPage(1);
                            }}
                            placeholder="Rechercher un utilisateur"
                        />
                        <TypeToggle
                            type={type}
                            setType={(t) => {
                                setType(t);
                                setPage(1);
                            }}
                        />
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

            {/* ✅ Tableau */}
            <div className="bg-white shadow rounded border">
                {view === "users" ? (
                    <RankingTable
                        rows={paginatedUsers}
                        offset={(page - 1) * PAGE_SIZE}
                        currentUserId={currentUserId}
                    />
                ) : (
                    <CompanyRankingTable
                        rows={paginatedCompanies}
                        offset={(page - 1) * PAGE_SIZE}
                    />
                )}
            </div>

            {/* ✅ Pagination */}
            <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-gray-600">
                    {Math.min((page - 1) * PAGE_SIZE + 1, total)} -{" "}
                    {Math.min(page * PAGE_SIZE, total)} de {total}{" "}
                    {view === "users" ? "utilisateurs" : "entreprises"}
                </div>
                <Pagination page={page} setPage={setPage} totalPages={totalPages} />
            </div>
        </div>
    );
}
