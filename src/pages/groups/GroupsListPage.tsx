// src/pages/groups/GroupsListPage.tsx
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useGroupsList } from "@/hooks/useGroups";
import { useAuthStore } from "@/store/useAuthContextStore";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Globe2, Lock, Users, ShieldCheck } from "lucide-react";

const PAGE_SIZE = 12;

type FilterType = "all" | "public" | "private" | "certified";

export default function GroupsListPage() {
    const { groups, loading, error } = useGroupsList();
    const session = useAuthStore((s) => s.session);
    const currentUserId = session?.user?.id ?? "";
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<FilterType>("all");

    const filteredGroups = useMemo(() => {
        let filtered = groups;

        // Filtrer les groupes non visibles (par défaut visible si undefined)
        filtered = filtered.filter((g) => g.isVisible !== false);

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

    const totalPages =
        filteredGroups.length === 0
            ? 1
            : Math.ceil(filteredGroups.length / PAGE_SIZE);

    const currentPage = Math.min(page, totalPages);
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const paginatedGroups = filteredGroups.slice(
        startIndex,
        startIndex + PAGE_SIZE,
    );

    const handleSearchChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setSearch(event.target.value);
        setPage(1);
    };

    const handleFilterChange = (newFilter: FilterType) => {
        setFilter(newFilter);
        setPage(1);
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-muted-foreground">
                    Chargement des communautés...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-destructive">
                    Impossible de charger les communautés.
                </p>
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
                        className="w-full md:w-64 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#77DD77]"
                    />

                    {/* Bouton créer */}
                    <Button
                        asChild
                        className="flex items-center gap-2 hover:bg-[#4CCB6E] hover:text-white bg-white text-purple-400 shadow-md"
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
                    className={filter === "all" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}
                >
                    Tous
                </Button>
                <Button
                    variant={filter === "public" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("public")}
                    className={filter === "public" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}
                >
                    <Globe2 className="w-3 h-3 mr-1" />
                    Public
                </Button>
                <Button
                    variant={filter === "private" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("private")}
                    className={filter === "private" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}
                >
                    <Lock className="w-3 h-3 mr-1" />
                    Privé
                </Button>
                <Button
                    variant={filter === "certified" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("certified")}
                    className={filter === "certified" ? "bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90" : ""}
                >
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Certifié
                </Button>
            </div>

            {/* Compteur */}
            <p className="text-xs text-muted-foreground">
                {filteredGroups.length} communauté
                {filteredGroups.length > 1 ? "s" : ""} trouvée
                {search.trim() ? ` pour "${search.trim()}"` : ""}.
            </p>

            {/* Liste */}
            {filteredGroups.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Aucune communauté ne correspond à votre recherche.
                </p>
            ) : (
                <>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {paginatedGroups.map((group) => {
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
                                    className={`${borderColor} ${bgColor} shadow-sm transition-all`}
                                >
                                    <CardHeader className="flex flex-row items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${iconBg} text-[#112A46]`}>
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
                                        className="border-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/10"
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

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-4 pt-4">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                            >
                                Précédent
                            </Button>
                            <span className="text-xs text-muted-foreground">
                Page {currentPage} / {totalPages}
              </span>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages}
                                onClick={() =>
                                    setPage((p) => Math.min(totalPages, p + 1))
                                }
                            >
                                Suivant
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
