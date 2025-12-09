// src/pages/groups/GroupsListPage.tsx
import React, { useMemo, useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useGroupsStore } from "@/store/useGroupsStore";
import { toast } from "sonner";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Globe2, Lock, Users, ShieldCheck, Loader2 } from "lucide-react";

const ITEMS_PER_LOAD = 9;

type FilterType = "all" | "public" | "private" | "certified";

// Composant Skeleton pour les cartes en chargement
function GroupCardSkeleton() {
    return (
        <Card className="border-[#b8e6c2] bg-white/80 shadow-sm animate-pulse">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="flex items-center gap-2 w-full">
                    <div className="h-10 w-10 rounded-full bg-gray-200" />
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                        <div className="flex gap-1">
                            <div className="h-5 w-16 bg-gray-200 rounded" />
                            <div className="h-5 w-20 bg-gray-200 rounded" />
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-full" />
                    <div className="h-3 bg-gray-200 rounded w-5/6" />
                    <div className="h-3 bg-gray-200 rounded w-4/6" />
                </div>
            </CardContent>
            <CardFooter>
                <div className="h-9 bg-gray-200 rounded w-full" />
            </CardFooter>
        </Card>
    );
}

export default function GroupsListPage() {
    const { groups, isLoadingList, listError, fetchGroups } = useGroupsStore();
    const location = useLocation();
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<FilterType>("all");
    const [displayCount, setDisplayCount] = useState(ITEMS_PER_LOAD);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const loaderRef = useRef<HTMLDivElement>(null);
    const toastShownRef = useRef(false);

    // Charger les groupes au montage
    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    // Afficher le toast si on revient après avoir quitté un groupe
    useEffect(() => {
        const state = location.state as { leftGroup?: boolean } | null;
        if (state?.leftGroup && !toastShownRef.current) {
            toastShownRef.current = true;
            toast.success("Vous avez quitté la communauté avec succès.");
            fetchGroups(); // Rafraîchir la liste des groupes
            // Nettoyer l'état pour éviter de réafficher le toast
            window.history.replaceState({}, document.title);
        }
    }, [location.state, fetchGroups]);

    const filteredGroups = useMemo(() => {
        let filtered = groups;

        // Filtrer les groupes non visibles (par défaut visible si undefined)
        filtered = filtered.filter((g) => g.isVisible);

        // Filtrer par type
        if (filter === "public") {
            filtered = filtered.filter((g) => g.isPublic && !g.isCertified);
        } else if (filter === "private") {
            filtered = filtered.filter((g) => !g.isPublic && !g.isCertified);
        } else if (filter === "certified") {
            filtered = filtered.filter((g) => g.isCertified);
        }

        // Filtrer par recherche
        const term = search.trim().toLowerCase();
        if (term) {
            filtered = filtered.filter((g) => {
                const name = g.name.toLowerCase();
                const desc = (g.description ?? "").toLowerCase();
                return name.includes(term) || desc.includes(term);
            });
        }

        // Trier les certifiés par nombre de membres décroissant
        if (filter === "certified" || filter === "all") {
            filtered = filtered.sort((a, b) => {
                // Les certifiés d'abord, triés par nombre de membres
                if (a.isCertified && !b.isCertified) return -1;
                if (!a.isCertified && b.isCertified) return 1;
                if (a.isCertified && b.isCertified) {
                    return (b.memberCount ?? 0) - (a.memberCount ?? 0);
                }
                return 0;
            });
        }

        return filtered;
    }, [groups, search, filter]);

    // Groupes à afficher (scroll infini)
    const displayedGroups = useMemo(() => {
        return filteredGroups.slice(0, displayCount);
    }, [filteredGroups, displayCount]);

    const hasMore = displayCount < filteredGroups.length;

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setSearch(event.target.value);
        setDisplayCount(ITEMS_PER_LOAD); // Reset au début
    };

    const handleFilterChange = (newFilter: FilterType) => {
        setFilter(newFilter);
        setDisplayCount(ITEMS_PER_LOAD); // Reset au début
    };

    // Intersection Observer pour le scroll infini
    useEffect(() => {
        if (!loaderRef.current || !hasMore || isLoadingMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setIsLoadingMore(true);
                    // Simuler un petit délai pour effet smooth
                    setTimeout(() => {
                        setDisplayCount((prev) => prev + ITEMS_PER_LOAD);
                        setIsLoadingMore(false);
                    }, 300);
                }
            },
            { threshold: 0.1, rootMargin: "200px" }
        );

        observer.observe(loaderRef.current);

        return () => observer.disconnect();
    }, [hasMore, isLoadingMore]);

    if (isLoadingList) {
        return (
            <div className="space-y-6">
                {/* Header skeleton */}
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-48 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-96" />
                </div>

                {/* Filtres skeleton */}
                <div className="flex gap-2">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-9 w-24 bg-gray-200 rounded animate-pulse" />
                    ))}
                </div>

                {/* Grille skeleton */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <GroupCardSkeleton key={i} />
                    ))}
                </div>
            </div>
        );
    }

    if (listError) {
        return (
            <div className="flex flex-col justify-center items-center h-full gap-4">
                <div className="text-destructive text-6xl">⚠️</div>
                <p className="text-destructive font-semibold">
                    Impossible de charger les communautés.
                </p>
                <Button onClick={() => window.location.reload()} variant="outline">
                    Réessayer
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header + actions */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Communautés</h1>
                    <p className="text-sm text-muted-foreground">
                        Rejoignez une communauté ou créez la vôtre pour avancer ensemble
                        sur votre empreinte carbone.
                    </p>
                </div>

                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                    {/* Barre de recherche */}
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="Rechercher une communauté..."
                        className="w-full md:w-64 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#77DD77] transition-all"
                    />

                    {/* Bouton créer */}
                    <Button
                        asChild
                        className="flex items-center gap-2 hover:bg-[#4CCB6E] hover:text-white bg-white text-purple-400 shadow-md transition-all"
                    >
                        <Link to="/groups/create">
                            <Users className="w-4 h-4" />
                            <span>Créer une communauté</span>
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Filtres */}
            <div className="flex flex-wrap gap-2">
                <Button
                    variant={filter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("all")}
                    className={`transition-all ${filter === "all" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}`}
                >
                    Tous
                </Button>
                <Button
                    variant={filter === "public" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("public")}
                    className={`transition-all ${filter === "public" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}`}
                >
                    <Globe2 className="w-3 h-3 mr-1" />
                    Public
                </Button>
                <Button
                    variant={filter === "private" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("private")}
                    className={`transition-all ${filter === "private" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}`}
                >
                    <Lock className="w-3 h-3 mr-1" />
                    Privé
                </Button>
                <Button
                    variant={filter === "certified" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("certified")}
                    className={`transition-all ${filter === "certified" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}`}
                >
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Certifié
                </Button>
            </div>

            {/* Compteur avec animation */}
            <div className="flex items-center gap-2">
                <p className="text-xs text-muted-foreground">
                    {filteredGroups.length} communauté
                    {filteredGroups.length > 1 ? "s" : ""} trouvée
                    {search.trim() ? ` pour "${search.trim()}"` : ""}.
                </p>
                {isLoadingMore && (
                    <Loader2 className="w-3 h-3 animate-spin text-[#77DD77]" />
                )}
            </div>

            {/* Liste */}
            {filteredGroups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <div className="text-6xl">🔍</div>
                    <p className="text-sm text-muted-foreground">
                        Aucune communauté ne correspond à votre recherche.
                    </p>
                </div>
            ) : (
                <>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {displayedGroups.map((group, index) => {
                            const borderColor = group.isCertified
                                ? "border-[#1c7c54]"
                                : "border-[#b8e6c2]";
                            const bgColor = group.isCertified
                                ? "bg-[#1c7c54]/5 hover:bg-[#1c7c54]/10"
                                : "bg-white/80 hover:bg-white";
                            const iconBg = group.isCertified
                                ? "bg-[#1c7c54]/20"
                                : "bg-[#77DD77]/20";

                            return (
                                <Card
                                    key={group.idGroup}
                                    className={`${borderColor} ${bgColor} shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] animate-in fade-in slide-in-from-bottom-4`}
                                    style={{
                                        animationDelay: `${(index % ITEMS_PER_LOAD) * 50}ms`,
                                        animationDuration: '400ms',
                                    }}
                                >
                                    <CardHeader className="flex flex-row items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg} text-[#112A46] transition-transform group-hover:scale-110`}>
                                                {group.isCertified ? (
                                                    <Building2 className="w-5 h-5" />
                                                ) : (
                                                    <Users className="w-5 h-5" />
                                                )}
                                            </div>
                                            <div>
                                                <CardTitle className="text-base flex items-center gap-1">
                                                    {group.name}
                                                    {group.isCertified && (
                                                        <ShieldCheck className="w-4 h-4 text-[#1c7c54]" />
                                                    )}
                                                </CardTitle>
                                                <div className="flex flex-wrap gap-1 mt-1">
                                                    <Badge variant="outline" className="flex items-center gap-1">
                                                        {group.isPublic ? (
                                                            <>
                                                                <Globe2 className="w-3 h-3" />
                                                                Public
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Lock className="w-3 h-3" />
                                                                Privé
                                                            </>
                                                        )}
                                                    </Badge>
                                                    {group.memberCount !== undefined && (
                                                        <Badge variant="secondary" className="flex items-center gap-1">
                                                            <Users className="w-3 h-3" />
                                                            {group.memberCount} membre{group.memberCount > 1 ? "s" : ""}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent>
                                        {group.description ? (
                                            <p className="text-sm text-muted-foreground line-clamp-3">
                                                {group.description}
                                            </p>
                                        ) : (
                                            <p className="text-sm text-muted-foreground italic">
                                                Pas de description pour cette communauté.
                                            </p>
                                        )}
                                    </CardContent>

                                    <CardFooter className="flex items-center justify-end">
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="border-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/10 transition-all"
                                        >
                                            <Link to={`/groups/${group.idGroup}`}>
                                                Voir la communauté
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {/* Loader moderne pour scroll infini */}
                    {hasMore && (
                        <div ref={loaderRef} className="flex justify-center py-8">
                            <div className="flex flex-col items-center gap-3">
                                <div className="relative">
                                    <div className="h-12 w-12 rounded-full border-4 border-[#77DD77]/20" />
                                    <div className="absolute top-0 h-12 w-12 animate-spin rounded-full border-4 border-transparent border-t-[#77DD77]" />
                                </div>
                                <span className="text-sm text-muted-foreground animate-pulse">
                                    Chargement des communautés...
                                </span>
                            </div>
                        </div>
                    )}

                    {!hasMore && displayedGroups.length > 0 && (
                        <div className="flex flex-col items-center gap-3 py-8">
                            <p className="text-center text-sm text-muted-foreground">
                                Vous avez vu toutes les communautés
                            </p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}