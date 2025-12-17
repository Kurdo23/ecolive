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
import { getGroupLogoUrl } from "@/api/groups";
import type { Group } from "@/domain/interfaces/Group.ts";

// Nombre de cartes à charger par batch lors du scroll
const ITEMS_PER_LOAD = 9;

type FilterType = "all" | "public" | "private" | "certified";

/**
 * Composant GroupLogo - Affiche le logo d'un groupe ou une icône par défaut
 * Charge le logo de manière asynchrone depuis Supabase Storage
 */
interface GroupLogoProps {
    group: Group;
}

function GroupLogo({ group }: GroupLogoProps) {
    const [logoUrl, setLogoUrl] = useState<string | null>(null);

    useEffect(() => {
        const loadLogo = async () => {
            if (group.logo) {
                const url = await getGroupLogoUrl(group.logo);
                setLogoUrl(url);
            }
        };
        loadLogo();
    }, [group.logo]);

    const iconBg = group.isCertified ? "bg-amber-100" : "bg-blue-50";
    const iconColor = group.isCertified ? "text-amber-700" : "text-[#112A46]";

    if (logoUrl) {
        return (
            <div className="flex h-11 w-11 items-center justify-center rounded-full overflow-hidden border-2 border-gray-200 flex-shrink-0">
                <img
                    src={logoUrl}
                    alt={group.name}
                    className="w-full h-full object-cover"
                />
            </div>
        );
    }

    // Fallback vers icône
    return (
        <div className={`flex h-11 w-11 items-center justify-center rounded-full ${iconBg} ${iconColor} transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 flex-shrink-0`}>
            {group.isCertified ? (
                <Building2 className="w-5 h-5" />
            ) : (
                <Users className="w-5 h-5" />
            )}
        </div>
    );
}

/**
 * Composant Skeleton - Représente une carte de groupe en chargement
 * Utilise animate-pulse pour un effet de pulsation subtil
 */
function GroupCardSkeleton() {
    return (
        <Card className="border-[#b8e6c2] bg-white/80 shadow-sm animate-pulse overflow-hidden">
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                <div className="flex items-center gap-3 w-full">
                    {/* Avatar skeleton */}
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex-shrink-0" />

                    <div className="flex-1 space-y-2">
                        {/* Titre skeleton */}
                        <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-3/4" />

                        {/* Badges skeleton */}
                        <div className="flex gap-1.5">
                            <div className="h-5 w-16 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded" />
                            <div className="h-5 w-20 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded" />
                        </div>
                    </div>
                </div>
            </CardHeader>

            {/* Description skeleton */}
            <CardContent className="pb-4">
                <div className="space-y-2">
                    <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-full" />
                    <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-5/6" />
                    <div className="h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-4/6" />
                </div>
            </CardContent>

            {/* Bouton skeleton */}
            <CardFooter className="pt-3">
                <div className="h-9 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded w-full" />
            </CardFooter>
        </Card>
    );
}

export default function GroupsListPage() {
    // ═══════════════════════════════════════════════════════════
    // STORE & HOOKS
    // ═══════════════════════════════════════════════════════════
    const { groups, isLoadingList, listError, fetchGroups } = useGroupsStore();
    const location = useLocation();

    // ═══════════════════════════════════════════════════════════
    // STATE LOCAL
    // ═══════════════════════════════════════════════════════════
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<FilterType>("all");
    const [displayCount, setDisplayCount] = useState(ITEMS_PER_LOAD);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // ═══════════════════════════════════════════════════════════
    // REFS
    // ═══════════════════════════════════════════════════════════
    const loaderRef = useRef<HTMLDivElement>(null);
    const toastShownRef = useRef(false);

    // ═══════════════════════════════════════════════════════════
    // EFFECTS
    // ═══════════════════════════════════════════════════════════

    // Chargement initial des groupes au montage du composant
    useEffect(() => {
        fetchGroups();
    }, [fetchGroups]);

    // Gestion du toast de confirmation après avoir quitté un groupe
    // Utilise location.state pour détecter le retour depuis GroupDetailPage
    useEffect(() => {
        const state = location.state as { leftGroup?: boolean } | null;
        if (state?.leftGroup && !toastShownRef.current) {
            toastShownRef.current = true;
            toast.success("Vous avez quitté la communauté avec succès.");
            fetchGroups();
            // Nettoyer l'état de navigation pour éviter de réafficher le toast au refresh
            window.history.replaceState({}, document.title);
        }
    }, [location.state, fetchGroups]);

    // ═══════════════════════════════════════════════════════════
    // COMPUTED VALUES (MEMOIZED)
    // ═══════════════════════════════════════════════════════════

    /**
     * Groupes filtrés et triés selon les critères actifs
     * 1. Filtre par visibilité (isVisible)
     * 2. Filtre par type (public/privé/certifié)
     * 3. Filtre par recherche textuelle (nom + description)
     * 4. Tri : certifiés en premier, puis par nombre de membres décroissant
     */
    const filteredGroups = useMemo(() => {
        let filtered = groups;

        // Étape 1 : Ne garder que les groupes visibles
        filtered = filtered.filter((g) => g.isVisible);

        // Étape 2 : Filtrage par type de communauté
        if (filter === "public") {
            filtered = filtered.filter((g) => g.isPublic && !g.isCertified);
        } else if (filter === "private") {
            filtered = filtered.filter((g) => !g.isPublic && !g.isCertified);
        } else if (filter === "certified") {
            filtered = filtered.filter((g) => g.isCertified);
        }

        // Étape 3 : Recherche textuelle dans nom et description
        const term = search.trim().toLowerCase();
        if (term) {
            filtered = filtered.filter((g) => {
                const name = g.name.toLowerCase();
                const desc = (g.description ?? "").toLowerCase();
                return name.includes(term) || desc.includes(term);
            });
        }

        // Étape 4 : Tri intelligent (certifiés d'abord, puis par popularité)
        if (filter === "certified" || filter === "all") {
            filtered = filtered.sort((a, b) => {
                // Les certifiés ont la priorité absolue
                if (a.isCertified && !b.isCertified) return -1;
                if (!a.isCertified && b.isCertified) return 1;

                // Si les deux sont certifiés, trier par nombre de membres décroissant
                if (a.isCertified && b.isCertified) {
                    return (b.memberCount ?? 0) - (a.memberCount ?? 0);
                }

                return 0;
            });
        }

        return filtered;
    }, [groups, search, filter]);

    /**
     * Groupes actuellement affichés (gestion du scroll infini)
     * Slice des N premiers groupes filtrés selon displayCount
     */
    const displayedGroups = useMemo(() => {
        return filteredGroups.slice(0, displayCount);
    }, [filteredGroups, displayCount]);

    // Indicateur de disponibilité de plus de contenu
    const hasMore = displayCount < filteredGroups.length;

    // ═══════════════════════════════════════════════════════════
    // HANDLERS
    // ═══════════════════════════════════════════════════════════

    /**
     * Gestion de la recherche textuelle
     * Reset le compteur d'affichage pour repartir du début
     */
    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(event.target.value);
        setDisplayCount(ITEMS_PER_LOAD);
    };

    /**
     * Changement de filtre (all, public, private, certified)
     * Reset le compteur d'affichage pour repartir du début
     */
    const handleFilterChange = (newFilter: FilterType) => {
        setFilter(newFilter);
        setDisplayCount(ITEMS_PER_LOAD);
    };

    // ═══════════════════════════════════════════════════════════
    // SCROLL INFINI (Intersection Observer)
    // ═══════════════════════════════════════════════════════════

    /**
     * Détection du scroll pour charger progressivement plus de groupes
     * - Observe l'élément loaderRef
     * - Déclenche le chargement 200px avant d'atteindre le loader
     * - Chargement instantané pour une meilleure expérience utilisateur
     */
    useEffect(() => {
        if (!loaderRef.current || !hasMore || isLoadingMore) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting) {
                    setIsLoadingMore(true);
                    // Utilise requestAnimationFrame pour un chargement fluide et rapide
                    requestAnimationFrame(() => {
                        setDisplayCount((prev) => prev + ITEMS_PER_LOAD);
                        requestAnimationFrame(() => {
                            setIsLoadingMore(false);
                        });
                    });
                }
            },
            {
                threshold: 0.1,
                rootMargin: "200px", // Commence à charger avant d'atteindre le bas
            }
        );

        observer.observe(loaderRef.current);

        return () => observer.disconnect();
    }, [hasMore, isLoadingMore]);

    // ═══════════════════════════════════════════════════════════
    // ÉTATS DE CHARGEMENT & ERREURS
    // ═══════════════════════════════════════════════════════════

    // État : Chargement initial de la page
    if (isLoadingList) {
        return (
            <div className="space-y-6 animate-in fade-in duration-500">
                {/* Header skeleton */}
                <div className="animate-pulse space-y-3">
                    <div className="h-8 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg w-56 mb-2" />
                    <div className="h-4 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg w-[420px] max-w-full" />
                </div>

                {/* Barre de recherche + bouton créer skeleton */}
                <div className="flex flex-col gap-3 md:flex-row md:justify-between animate-pulse">
                    <div className="h-10 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg w-full md:w-72" />
                    <div className="h-10 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg w-full md:w-56" />
                </div>

                {/* Filtres skeleton */}
                <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="h-9 w-24 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg animate-pulse"
                            style={{ animationDelay: `${i * 50}ms` }}
                        />
                    ))}
                </div>

                {/* Grille de cartes skeleton */}
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            style={{ animationDelay: `${i * 80}ms` }}
                            className="animate-in fade-in slide-in-from-bottom-4 duration-400"
                        >
                            <GroupCardSkeleton />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    // État : Erreur de chargement
    if (listError) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[60vh] gap-6 animate-in fade-in zoom-in duration-500">
                <div className="text-destructive text-7xl animate-bounce">⚠️</div>
                <div className="text-center space-y-2">
                    <p className="text-destructive font-semibold text-lg">
                        Impossible de charger les communautés
                    </p>
                    <p className="text-sm text-muted-foreground max-w-md">
                        Une erreur est survenue lors de la récupération des données.
                        Veuillez réessayer dans quelques instants.
                    </p>
                </div>
                <Button
                    onClick={() => window.location.reload()}
                    variant="outline"
                    className="gap-2"
                >
                    🔄 Réessayer
                </Button>
            </div>
        );
    }

    // ═══════════════════════════════════════════════════════════
    // RENDU PRINCIPAL
    // ═══════════════════════════════════════════════════════════
    return (
        <div className="space-y-7 animate-in fade-in slide-in-from-bottom-2 duration-700">
            {/* ─────────────────────────────────────────────────────── */}
            {/* HEADER : Titre + Recherche + Bouton créer              */}
            {/* ─────────────────────────────────────────────────────── */}
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                {/* Titre et description */}
                <div className="space-y-1.5">
                    <h1 className="text-3xl font-bold text-[#112A46] tracking-tight">
                        Communautés
                    </h1>
                    <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
                        Rejoignez une communauté ou créez la vôtre pour avancer ensemble
                        sur votre empreinte carbone et partager vos défis.
                    </p>
                </div>

                {/* Actions : Recherche + Bouton créer */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center shrink-0">
                    {/* Barre de recherche */}
                    <input
                        type="text"
                        value={search}
                        onChange={handleSearchChange}
                        placeholder="🔍 Rechercher..."
                        className="w-full md:w-72 rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all shadow-sm hover:border-gray-300"
                    />

                    {/* Bouton créer une communauté */}
                    <Button
                        asChild
                        className="flex items-center gap-2 bg-[#112A46] hover:bg-[#1a3f5e] text-white shadow-md hover:shadow-lg transition-all font-medium px-5"
                    >
                        <Link to="/groups/create">
                            <Users className="w-4 h-4" />
                            <span>Créer une communauté</span>
                        </Link>
                    </Button>
                </div>
            </div>

            {/* ─────────────────────────────────────────────────────── */}
            {/* FILTRES : All, Public, Privé, Certifié                 */}
            {/* ─────────────────────────────────────────────────────── */}
            <div className="flex flex-wrap gap-2.5 bg-white/60 backdrop-blur-sm p-3 rounded-xl border border-gray-100 shadow-sm">
                <Button
                    variant={filter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("all")}
                    className={`transition-all font-medium ${
                        filter === "all"
                            ? "bg-[#112A46] text-white hover:bg-[#1a3f5e] shadow-md"
                            : "bg-white hover:bg-gray-50 border-gray-200 hover:border-[#112A46]"
                    }`}
                >
                    Tous
                </Button>

                <Button
                    variant={filter === "public" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("public")}
                    className={`transition-all font-medium ${
                        filter === "public"
                            ? "bg-[#112A46] text-white hover:bg-[#1a3f5e] shadow-md"
                            : "bg-white hover:bg-gray-50 border-gray-200 hover:border-[#112A46]"
                    }`}
                >
                    <Globe2 className="w-3.5 h-3.5 mr-1.5" />
                    Public
                </Button>

                <Button
                    variant={filter === "private" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("private")}
                    className={`transition-all font-medium ${
                        filter === "private"
                            ? "bg-[#112A46] text-white hover:bg-[#1a3f5e] shadow-md"
                            : "bg-white hover:bg-gray-50 border-gray-200 hover:border-[#112A46]"
                    }`}
                >
                    <Lock className="w-3.5 h-3.5 mr-1.5" />
                    Privé
                </Button>

                <Button
                    variant={filter === "certified" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleFilterChange("certified")}
                    className={`transition-all font-medium ${
                        filter === "certified"
                            ? "bg-[#112A46] text-white hover:bg-[#1a3f5e] shadow-md"
                            : "bg-white hover:bg-gray-50 border-gray-200 hover:border-[#112A46]"
                    }`}
                >
                    <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                    Certifié
                </Button>
            </div>

            {/* ─────────────────────────────────────────────────────── */}
            {/* COMPTEUR : Nombre de résultats + Loader                */}
            {/* ─────────────────────────────────────────────────────── */}
            <div className="flex items-center gap-3 py-1">
                <p className="text-sm text-gray-600 font-medium">
                    <span className="text-[#112A46] font-bold text-base">
                        {filteredGroups.length}
                    </span>{" "}
                    communauté{filteredGroups.length > 1 ? "s" : ""}
                    {search.trim() && (
                        <span className="text-xs ml-1">
                            pour <span className="italic font-semibold">"{search.trim()}"</span>
                        </span>
                    )}
                </p>

                {/* Indicateur de chargement progressif */}
                {isLoadingMore && (
                    <div className="flex items-center gap-2 text-xs text-[#112A46]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="animate-pulse font-medium">Chargement...</span>
                    </div>
                )}
            </div>

            {/* ─────────────────────────────────────────────────────── */}
            {/* GRILLE DE CARTES ou ÉTAT VIDE                          */}
            {/* ─────────────────────────────────────────────────────── */}
            {filteredGroups.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 gap-6 animate-in fade-in zoom-in duration-500">
                    <div className="relative">
                        <div className="text-8xl opacity-40">🔍</div>
                        <div className="absolute -top-2 -right-2 text-4xl animate-bounce">❓</div>
                    </div>
                    <div className="text-center space-y-3 max-w-md">
                        <p className="text-xl font-bold text-[#112A46]">
                            Aucune communauté trouvée
                        </p>
                        <p className="text-sm text-gray-600 leading-relaxed">
                            {search.trim()
                                ? `Aucun résultat pour "${search.trim()}". Essayez d'autres mots-clés ou créez la communauté de vos rêves !`
                                : "Il n'y a pas encore de communauté dans cette catégorie. Soyez le premier à en créer une !"
                            }
                        </p>
                    </div>
                    <Button
                        asChild
                        size="lg"
                        className="bg-[#112A46] hover:bg-[#1a3f5e] text-white shadow-lg hover:shadow-xl transition-all gap-2 mt-2"
                    >
                        <Link to="/groups/create">
                            <Users className="w-5 h-5" />
                            Créer ma communauté
                        </Link>
                    </Button>
                </div>
            ) : (
                <>
                    {/* Grille de cartes de communautés */}
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {displayedGroups.map((group, index) => {
                            // Styles conditionnels selon le type de groupe
                            const borderColor = group.isCertified
                                ? "border-amber-300"
                                : "border-gray-200";
                            const bgColor = group.isCertified
                                ? "bg-gradient-to-br from-amber-50 to-yellow-50 hover:from-amber-100 hover:to-yellow-100"
                                : "bg-white hover:bg-gray-50/50";

                            return (
                                <Card
                                    key={group.idGroup}
                                    className={`${borderColor} ${bgColor} shadow-md transition-all duration-300 hover:shadow-xl hover:scale-[1.03] hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4 group overflow-hidden border-2`}
                                    style={{
                                        animationDelay: `${(index % ITEMS_PER_LOAD) * 60}ms`,
                                        animationDuration: "500ms",
                                    }}
                                >
                                    <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
                                        <div className="flex items-center gap-3 flex-1">
                                            {/* Logo de la communauté */}
                                            <GroupLogo group={group} />

                                            {/* Titre et badges */}
                                            <div className="flex-1 min-w-0">
                                                <CardTitle className="text-base flex items-center gap-1.5 mb-1.5 truncate text-[#112A46]">
                                                    <span className="truncate">{group.name}</span>
                                                    {group.isCertified && (
                                                        <ShieldCheck className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                                    )}
                                                    {/* Badge "Nouveau" si créé il y a moins de 7 jours */}
                                                    {group.timestamp && new Date().getTime() - new Date(group.timestamp).getTime() < 7 * 24 * 60 * 60 * 1000 && (
                                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-sm flex-shrink-0">
                                                            NEW
                                                        </span>
                                                    )}
                                                </CardTitle>

                                                <div className="flex flex-wrap gap-1.5 mt-1">
                                                    {/* Badge Public/Privé */}
                                                    <Badge
                                                        variant="outline"
                                                        className="flex items-center gap-1 text-xs border-gray-300 bg-white/80"
                                                    >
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

                                                    {/* Badge nombre de membres */}
                                                    {group.memberCount !== undefined && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="flex items-center gap-1 text-xs bg-[#112A46]/10 text-[#112A46] border-0"
                                                        >
                                                            <Users className="w-3 h-3" />
                                                            {group.memberCount} membre
                                                            {group.memberCount > 1 ? "s" : ""}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    {/* Description */}
                                    <CardContent className="pb-4">
                                        {group.description ? (
                                            <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                                                {group.description}
                                            </p>
                                        ) : (
                                            <p className="text-sm text-muted-foreground/60 italic">
                                                Aucune description disponible.
                                            </p>
                                        )}
                                    </CardContent>

                                    {/* Bouton d'action */}
                                    <CardFooter className="flex items-center justify-end pt-3 border-t border-gray-200/60">
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="border-[#112A46] text-[#112A46] hover:bg-[#112A46] hover:text-white transition-all font-medium shadow-sm hover:shadow"
                                        >
                                            <Link to={`/groups/${group.idGroup}`}>
                                                Voir la communauté →
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    {hasMore && (
                        <div
                            ref={loaderRef}
                            className="flex justify-center py-10 animate-in fade-in duration-500"
                        >
                            <div className="flex flex-col items-center gap-4">
                                {/* Spinner rotatif */}
                                <div className="relative">
                                    <div className="h-14 w-14 rounded-full border-4 border-gray-200" />
                                    <div className="absolute top-0 h-14 w-14 animate-spin rounded-full border-4 border-transparent border-t-[#112A46] border-r-[#112A46]" />
                                </div>

                                {/* Texte de chargement */}
                                <span className="text-sm font-medium text-[#112A46] animate-pulse">
                                    Chargement des communautés...
                                </span>
                            </div>
                        </div>
                    )}

                    {!hasMore && displayedGroups.length > 0 && (
                        <div className="flex flex-col items-center gap-3 py-10 animate-in fade-in duration-500">
                            <div className="h-px w-32 bg-gradient-to-r from-transparent via-border to-transparent" />
                            <p className="text-center text-sm text-muted-foreground">
                                Vous avez vu toutes les communautés disponibles
                            </p>
                            <div className="h-px w-32 bg-gradient-to-r from-transparent via-border to-transparent" />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}