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
import { useUserId } from "@/hooks/useAuth.ts";

export default function RankingPage() {
    const [view, setView] = useState<"users" | "companies">("users");
    const [query, setQuery] = useState("");
    const [type, setType] = useState<"co2" | "effort">("co2");
    const [isInitialized, setIsInitialized] = useState(false);

    const currentUserId = useUserId();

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

    // Ajouter le rang réel à chaque utilisateur
    const usersWithRanks = useMemo(() => {
        return users.map((user, index) => ({
            ...user,
            rank: index + 1
        }));
    }, [users]);

    // Filtrer les utilisateurs avec leurs rangs réels
    const filteredUsers = useMemo(() => {
        const filtered = usersWithRanks.filter((u) =>
            (u.username ?? "").toLowerCase().includes(query.toLowerCase())
        );

        // Si pas de recherche, retourner tous les utilisateurs
        if (!query.trim()) {
            return filtered;
        }

        // Si recherche active, vérifier si l'utilisateur actuel est dans les résultats
        const currentUserIndex = filtered.findIndex(u => u.id === currentUserId);
        const currentUser = currentUserIndex >= 0 ? filtered[currentUserIndex] : null;

        // Si l'utilisateur actuel est trouvé et son rang réel > 10
        if (currentUser && currentUser.rank && currentUser.rank > 10) {
            // Vérifier si l'utilisateur est déjà dans les 10 premiers résultats filtrés
            const userFilteredIndex = filtered.findIndex(u => u.id === currentUserId);

            // Si l'utilisateur n'est pas dans les 10 premiers résultats filtrés
            if (userFilteredIndex >= 10) {
                const top10 = filtered.slice(0, 10);

                // Créer un marqueur de séparation
                const separator = {
                    id: 'separator',
                    username: '...',
                    xp: 0,
                    monthly_avg: null,
                    previous_month_avg: null,
                    effort: null,
                    rank: -1, // Marqueur spécial
                    isSeparator: true
                };

                // Prendre 2 au-dessus, l'utilisateur, 2 en-dessous dans les résultats filtrés
                const contextStart = Math.max(0, userFilteredIndex - 2);
                const contextEnd = Math.min(filtered.length, userFilteredIndex + 3);
                const userContext = filtered.slice(contextStart, contextEnd);

                return [...top10, separator, ...userContext] as any;
            }
        }

        return filtered;
    }, [usersWithRanks, query, currentUserId]);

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
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-gray-50">
            <div className="max-w-7xl mx-auto p-6 space-y-6">
                {/* HEADER */}
                <div className="text-center py-6">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">Classements</h1>
                    <p className="text-gray-600">Découvrez les meilleurs contributeurs écologiques</p>
                </div>

                {/* TOGGLE */}
                <div className="flex justify-center gap-3 mb-6">
                    <button
                        className={`px-6 py-3 rounded-xl font-medium shadow-md transition-all duration-200 ${
                            view === "users"
                                ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 transform scale-105"
                                : "bg-white text-gray-700 hover:bg-gray-50 hover:shadow-lg"
                        }`}
                        onClick={() => setView("users")}
                    >
                        Classement Utilisateurs
                    </button>

                    <button
                        className={`px-6 py-3 rounded-xl font-medium shadow-md transition-all duration-200 ${
                            view === "companies"
                                ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 transform scale-105"
                                : "bg-white text-gray-700 hover:bg-gray-50 hover:shadow-lg"
                        }`}
                        onClick={() => setView("companies")}
                    >
                        Classement Entreprises
                    </button>
                </div>

                {/* SEARCH + FILTER */}
                {view === "users" && (
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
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
                    <div className="flex mb-6 w-full md:w-96">
                        <SearchBar
                            value={query}
                            onChange={setQuery}
                            placeholder="Rechercher une entreprise"
                        />
                    </div>
                )}

                {/* TABLE */}
                {isInitialLoad ? (
                    <div className="bg-white shadow-lg rounded-2xl border border-gray-200 p-12 flex justify-center items-center">
                        <div className="flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
                            <div className="text-gray-600 font-medium">Chargement des données...</div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white shadow-lg rounded-2xl border border-gray-200 overflow-hidden">
                        {view === "users" ? (
                            <RankingTable
                                rows={filteredUsers}
                                offset={0}
                                currentUserId={currentUserId}
                                hasSearchQuery={!!query.trim()}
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
                    <div ref={loadMoreRef} className="flex justify-center py-6">
                        {loading && (
                            <div className="flex items-center gap-3">
                                <div className="animate-spin rounded-full h-6 w-6 border-3 border-green-500 border-t-transparent"></div>
                                <div className="text-gray-600">Chargement...</div>
                            </div>
                        )}
                        {!loading && (view === "users" ? !userHasMore : !companyHasMore) && (
                            <div className="text-gray-500 font-medium">Fin du classement</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}