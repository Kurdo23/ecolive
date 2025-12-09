/**
 * Page de classement pour les utilisateurs et les entreprises avec scroll infini.
 */

"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import SearchBar from "../components/Ranking/SearchBar";
import TypeToggle from "../components/Ranking/TypeToggle";
import RankingTable from "../components/Ranking/RankingTable";
import CompanyRankingTable from "../components/Ranking/CompanyRankingTable";
import { useRankingStore } from "@/store/useRankingStore.ts";
import { useCompanyRankingStore } from "@/store/useCompanyRankingStore.ts";
import { useAuthStore } from "@/store/useAuthContextStore.ts";

export default function RankingPage() {
    const [view, setView] = useState<"users" | "companies">("users");
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [isInitialized, setIsInitialized] = useState(false);

    const session = useAuthStore((state) => state.session);
    const currentUserId = session?.user?.id ?? null;

    const {
        users,
        loading: userLoading,
        error: userError,
        hasMore: userHasMore,
        fetchMore: fetchMoreUsers,
        reset: resetUsers,
        setSortBy
    } = useRankingStore();

    const {
        companies,
        loading: companyLoading,
        error: companyError,
        hasMore: companyHasMore,
        fetchMore: fetchMoreCompanies,
        reset: resetCompanies
    } = useCompanyRankingStore();

    const observerRef = useRef<IntersectionObserver | null>(null);
    const loadMoreRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isInitialized) {
            resetUsers();
            resetCompanies();
            fetchMoreUsers();
            fetchMoreCompanies();
            setIsInitialized(true);
        }
    }, [isInitialized]);

    useEffect(() => {
        if (isInitialized) {
            setSortBy(type);
        }
    }, [type, isInitialized]);

    const filteredUsers = useMemo(() => {
        return users.filter((u) =>
            (u.username ?? "").toLowerCase().includes(query.toLowerCase())
        );
    }, [users, query]);

    const filteredCompanies = useMemo(() => {
        return companies.filter((c) =>
            c.name.toLowerCase().includes(query.toLowerCase())
        );
    }, [companies, query]);

    const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
        const [target] = entries;
        if (target.isIntersecting) {
            if (view === "users" && userHasMore && !userLoading) {
                fetchMoreUsers();
            } else if (view === "companies" && companyHasMore && !companyLoading) {
                fetchMoreCompanies();
            }
        }
    }, [view, userHasMore, userLoading, companyHasMore, companyLoading, fetchMoreUsers, fetchMoreCompanies]);

    useEffect(() => {
        if (observerRef.current) observerRef.current.disconnect();

        observerRef.current = new IntersectionObserver(handleObserver, {
            root: null,
            rootMargin: "200px",
            threshold: 0.1,
        });

        if (loadMoreRef.current) {
            observerRef.current.observe(loadMoreRef.current);
        }

        return () => {
            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [handleObserver]);

    const loading = view === "users" ? userLoading : companyLoading;
    const error = view === "users" ? userError : companyError;
    const hasData = view === "users" ? users.length > 0 : companies.length > 0;
    const isInitialLoad = !isInitialized || (loading && !hasData);

    if (error) return <div className="text-red-500 p-6">{error}</div>;

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* TOGGLE */}
            <div className="flex gap-4 mb-4">
                <button
                    className={`px-4 py-2 rounded shadow-sm transition-colors ${
                        view === "users"
                            ? "bg-green-500 text-white hover:bg-green-600"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                    onClick={() => setView("users")}
                >
                    Classement Utilisateurs
                </button>

                <button
                    className={`px-4 py-2 rounded shadow-sm transition-colors ${
                        view === "companies"
                            ? "bg-green-500 text-white hover:bg-green-600"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                    onClick={() => setView("companies")}
                >
                    Classement Entreprises
                </button>
            </div>

            {/* SEARCH + FILTER */}
            {view === "users" && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <SearchBar
                            value={query}
                            onChange={setQuery}
                            placeholder="Rechercher un utilisateur"
                        />

                        <TypeToggle
                            type={type}
                            setType={setType}
                        />
                    </div>
                </div>
            )}

            {view === "companies" && (
                <div className="flex mb-4 w-full md:w-80">
                    <SearchBar
                        value={query}
                        onChange={setQuery}
                        placeholder="Rechercher une entreprise"
                    />
                </div>
            )}

            {/* TABLE */}
            {isInitialLoad ? (
                <div className="bg-white shadow rounded border p-8 flex justify-center items-center">
                    <div className="text-gray-600">Chargement des données...</div>
                </div>
            ) : (
                <div className="bg-white shadow rounded border">
                    {view === "users" ? (
                        <RankingTable
                            rows={filteredUsers}
                            offset={0}
                            currentUserId={currentUserId}
                        />
                    ) : (
                        <CompanyRankingTable
                            rows={filteredCompanies}
                            offset={0}
                        />
                    )}
                </div>
            )}

            {/* LOADING INDICATOR & OBSERVER TARGET */}
            {!isInitialLoad && (
                <div ref={loadMoreRef} className="flex justify-center py-4">
                    {loading && <div className="text-gray-600">Chargement...</div>}
                    {!loading && (view === "users" ? !userHasMore : !companyHasMore) && (
                        <div className="text-gray-500">Fin du classement</div>
                    )}
                </div>
            )}
        </div>
    );
}