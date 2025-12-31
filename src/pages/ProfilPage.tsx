import {useEffect, useState} from "react";
import {NavLink, useNavigate} from "react-router-dom";
import {useUserStore} from "@/store/useUserRepoStore.ts";
import {useBadgeStore} from "@/store/useBadgeStore.ts";
import {useChallengeStore} from "@/store/useChallengeAdminStore.ts";
import {Skeleton} from "@/components/ui/skeleton.tsx";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Dialog, DialogContent, DialogTitle, DialogClose, DialogHeader} from "@/components/ui/dialog.tsx";
import type {Badge} from "@/domain/interfaces/Badge.ts";
import type {ChallengeAdmin} from "@/domain/interfaces/ChallengeAdmin.ts";
import defaultAvatar from "@/assets/avatar.png";
import {toast} from "sonner";
import {useAuthStore} from "@/store/useAuthContextStore.ts";
import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";
import {Label} from "@/components/ui/label"
import {Input} from "@/components/ui/input"
import {Button} from "@/components/ui/button"
import {BadgeCheck, Mail, UserCircle, Lock} from "lucide-react";
import { getXpBadge } from "@/utils/xpBadge";

function ProfilPage() {
    // Fonction pour obtenir le niveau basé sur l'XP
    const getLevel = (xp: number) => {
        if (xp < 50) return { name: "Débutant", color: "from-green-400 to-emerald-500" };
        if (xp < 150) return { name: "Confirmé", color: "from-blue-400 to-cyan-500" };
        if (xp < 300) return { name: "Expert", color: "from-purple-400 to-pink-500" };
        return { name: "Maître", color: "from-orange-400 to-red-500" };
    };

    // Fonction pour calculer le pourcentage de progression vers le prochain niveau
    const getProgressPercentage = (xp: number) => {
        if (xp < 50) return (xp / 50) * 100;        // 0-50 XP -> 0-100%
        if (xp < 150) return ((xp - 50) / 100) * 100;  // 50-150 XP -> 0-100%
        if (xp < 300) return ((xp - 150) / 150) * 100; // 150-300 XP -> 0-100%
        return 100; // Niveau max atteint
    };

    // States de données
    const [userBadges, setUserBadges] = useState<Badge[]>([]);
    const [badgeUrls, setBadgeUrls] = useState<{ [idBadge: number]: string | null }>({});
    const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
    const [selectedChallenge, setSelectedChallenge] = useState<ChallengeAdmin | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [favoriteBadges, setFavoriteBadges] = useState<Badge[]>([]);
    const [favoriteBadgeUrls, setFavoriteBadgeUrls] = useState<{ [idBadge: number]: string | null }>({});
    const [localFavorites, setLocalFavorites] = useState<Set<number>>(new Set());
    const [totalXpFromChallenges, setTotalXpFromChallenges] = useState<number>(0);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [formData, setFormData] = useState({name: "", lastname: "", username: "", password: "", confirmPassword: ""});
    const [filter, setFilter] = useState<"all" | "public" | "private" | "certified">("all");
    const [loadingGroups, setLoadingGroups] = useState<boolean>(true);


    // Store user
    const currentUser = useUserStore((state) => state.currentUser);
    const fetchUser = useUserStore((state) => state.fetchUser);
    const updateUser = useUserStore((state) => state.updateUser);
    const avatarUrl = useUserStore((state) => state.avatarUrl);
    const getAvatarUrl = useUserStore((state) => state.getAvatarUrl);
    const uploadAvatar = useUserStore((state) => state.uploadAvatar);
    const deleteUser = useUserStore((state) => state.deleteUser)
    const userGroups = useUserStore((state) => state.userGroups);
    const fetchUserGroups = useUserStore((state) => state.fetchUserGroups);

    // Store badge et challenge
    const fetchBadgeUser = useBadgeStore((state) => state.fetchUserBadges);
    const getUrlBadge = useBadgeStore((state) => state.getUrlBadge);
    const loadingBadgeUser = useBadgeStore((state) => state.isLoading);
    const errorBadges = useBadgeStore((state) => state.error);
    const fetchChallengeById = useChallengeStore((state) => state.fetchChallengeById);
    const fetchFavoriteBadges = useBadgeStore((state) => state.fetchFavoriteBadges);
    const toggleFavoriteBadge = useBadgeStore((state) => state.toggleFavoriteBadge);

    // Store gestion authentification
    const logout = useAuthStore((state) => state.logOut)
    const navigate = useNavigate();

    // Récupère l'utilisateur courant
    useEffect(() => {
        const fetchUserAsync = async () => {
            await fetchUser();
        }
        fetchUserAsync()
    }, [fetchUser]);

    // Récupère les groupes d'un utilisateur
    useEffect(() => {
        if (currentUser?.idUser) {
            const fetchGroups = async () => {
                setLoadingGroups(true);
                await fetchUserGroups(currentUser.idUser);
                setLoadingGroups(false);
            };
            fetchGroups();
        }
    }, [currentUser, fetchUserGroups]);

    // Récupère l'avatar de l'utilisateur
    useEffect(() => {
        if (!currentUser?.avatar) return;

        getAvatarUrl(currentUser.avatar);
    }, [currentUser?.avatar, getAvatarUrl]);

    // Récupération des badges utilisateur et URL images
    useEffect(() => {
        const fetchBadges = async () => {
            if (!currentUser?.idUser) return;

            const badges = await fetchBadgeUser(currentUser.idUser);
            setUserBadges(badges);

            const urls: { [idBadge: number]: string | null } = {};
            await Promise.all(
                badges.map(async (badge) => {
                    urls[badge.idBadge] = await getUrlBadge(badge.avatar_badge || "");
                })
            );
            setBadgeUrls(urls);
        };
        fetchBadges();
    }, [currentUser?.idUser, fetchBadgeUser, getUrlBadge]);

    // Calcule l'experience de l'utilisateur
    // TODO : se sera 100% à changer, normalement c'est dans la table user que l'exp est mais pour la démo c'est ok
    useEffect(() => {
        const fetchChallengesXP = async () => {
            if (!userBadges.length) return;

            const xpList: number[] = [];

            await Promise.all(
                userBadges.map(async (badge) => {
                    if (badge.idChallenge) {
                        const challenge = await fetchChallengeById(badge.idChallenge);
                        if (challenge?.experience) {
                            xpList.push(challenge.experience);
                        }
                    }
                })
            );

            const totalXp = xpList.reduce((sum, xp) => sum + xp, 0);
            setTotalXpFromChallenges(totalXp);
        };

        fetchChallengesXP();
    }, [userBadges, fetchChallengeById]);

    // Récupère les badges favoris de l'utilisateur
    useEffect(() => {
        const fetchFavorites = async () => {
            if (!currentUser?.idUser) return;

            const favorites = await fetchFavoriteBadges(currentUser.idUser.toString());
            setFavoriteBadges(favorites);

            // Récupère les URLs des images des badges favoris
            const urls: { [idBadge: number]: string | null } = {};
            await Promise.all(
                favorites.map(async (badge) => {
                    urls[badge.idBadge] = await getUrlBadge(badge.avatar_badge || "");
                })
            );
            setFavoriteBadgeUrls(urls);
        };
        fetchFavorites();
    }, [currentUser?.idUser, fetchFavoriteBadges, getUrlBadge]);

    // Initialise les favoris locaux quand les badges favoris sont chargés
    useEffect(() => {
        const favoriteIds = new Set(favoriteBadges.map(b => b.idBadge));
        setLocalFavorites(favoriteIds);
    }, [favoriteBadges]);

    // UseEffect pour la partie modifiicatiion des données personnelle, affichera le formulaire si editDialogue change de valeur
    useEffect(() => {
        if (editDialogOpen && currentUser) {
            setFormData({
                name: currentUser.name || "",
                lastname: currentUser.lastname || "",
                username: currentUser.username || "",
                password: "",
                confirmPassword: ""
            });
        }
    }, [editDialogOpen, currentUser]);

    /**
     * Gère le changement d'avatar
     */
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !currentUser) return;
        uploadAvatar(currentUser, file);
    };

    /**
     * Fre l'affichage du détail d'un badge lorsque l'on clique dessus
     */
    const handleBadgeClick = async (badge: Badge) => {
        setSelectedBadge(badge);
        if (badge.idChallenge) {
            const challenge = await fetchChallengeById(badge.idChallenge);
            setSelectedChallenge(challenge);
        } else {
            setSelectedChallenge(null);
        }
        setDialogOpen(true);
    };

    /**
     * Gère l'ajout d'un badge en favoris et respcete bien qu'il ne peut y en avoir que 3
     */
    const handleToggleFavorite = async (badge: Badge, e: React.MouseEvent) => {
        e.stopPropagation(); // Empêche d'ouvrir le dialog

        if (!currentUser?.idUser) return;

        const isFavorite = !localFavorites.has(badge.idBadge);

        // Vérification : max 3 favoris
        if (isFavorite && localFavorites.size >= 3) {
            toast.error("Tu peux avoir maximum 3 badges favoris !");
            return;
        }

        // Mise à jour optimiste de l'UI
        const newFavorites = new Set(localFavorites);
        if (isFavorite) {
            newFavorites.add(badge.idBadge);
        } else {
            newFavorites.delete(badge.idBadge);
        }
        setLocalFavorites(newFavorites);

        // Appel API
        const success = await toggleFavoriteBadge(currentUser.idUser.toString(), badge.idBadge, isFavorite);

        if (success) {
            // Recharge les badges favoris pour mettre à jour l'affichage en haut
            const favorites = await fetchFavoriteBadges(currentUser.idUser.toString());
            setFavoriteBadges(favorites);

            const urls: { [idBadge: number]: string | null } = {};
            await Promise.all(
                favorites.map(async (badge) => {
                    urls[badge.idBadge] = await getUrlBadge(badge.avatar_badge || "");
                })
            );
            setFavoriteBadgeUrls(urls);
        } else {
            // Rollback en cas d'erreur
            setLocalFavorites(localFavorites);
        }
        toast.success("Badge bien ajouté en favoris !")
    };

    // Gère la suppresion d'un profil utilisateur
    const handleDeleteProfile = async () => {
        if (!currentUser?.idUser) return;

        try {
            setIsDeleting(true);
            const success = await deleteUser(currentUser.idUser, "hard");
            if (!success) {
                toast.error("Suppression échouée");
            }

            toast.success("Profil supprimé avec succès");

            await logout();
            navigate("/");

        } catch (err) {
            console.error(err);


            toast.error("Erreur lors de la suppression du profil");
        } finally {
            setIsDeleting(false);
            setDeleteDialogOpen(false);
        }
    };

    // Gère la modification des données d'un profil
    const handleUpdateDataProfil = async () => {
        if (!formData.password || !formData.confirmPassword) {
            toast.error("Mot de passe requis");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            toast.error("Les mots de passe ne correspondent pas");
            return;
        }

        try {
            if (currentUser) {
                const userUpdated: UserProfil = {
                    idUser: currentUser?.idUser,
                    name: formData?.name,
                    lastname: formData.lastname,
                    email: currentUser?.email,
                    username: formData.username,
                    xp: totalXpFromChallenges,
                    isadmin: false,
                    dateinscription: new Date(),
                    lastmodified: new Date(),
                    first_login: false
                }

                await updateUser(userUpdated);
                useAuthStore.getState().updatePassword(formData.password);

                toast.success("Profil mis à jour !");
                setEditDialogOpen(false);
                await fetchUser();
            }

        } catch {
            toast.error("Erreur lors de la mise à jour");
        }
    }

    return (
        <div className="flex flex-col">

            {/* ========== SECTION PROFIL UTILISATEUR - REFONTE ========== */}
            <div className="flex flex-col items-center w-full mt-8 px-4">
                <div
                    className="w-full max-w-6xl bg-white border border-gray-200 rounded-3xl shadow-2xl overflow-hidden">
                    {/* Bandeau supérieur avec gradient moderne */}
                    <div className="h-40 bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-400 relative">
                        <div className="absolute inset-0 bg-black/5"></div>
                    </div>

                    {/* Contenu principal */}
                    <div className="px-8 pb-10 -mt-24 relative">
                        <div className="flex flex-col lg:flex-row gap-8">

                            {/* Colonne gauche - Avatar et actions */}
                            <div className="flex flex-col items-center lg:items-start">
                                <div className="relative group">
                                    <div
                                        className="absolute -inset-1 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full blur opacity-75 group-hover:opacity-100 transition"></div>
                                    <img
                                        src={avatarUrl || defaultAvatar}
                                        alt="Avatar utilisateur"
                                        className="relative w-36 h-36 rounded-full border-4 border-white shadow-2xl object-cover"
                                    />
                                    <span
                                        className="absolute bottom-2 right-2 inline-flex h-5 w-5 rounded-full bg-emerald-400 border-3 border-white shadow-lg">
                                        <span
                                            className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    </span>
                                </div>

                                <div className="flex flex-col gap-3 mt-6">
                                    <div className="flex gap-4">
                                        <label
                                            className="cursor-pointer px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 text-sm font-semibold transition-all shadow-lg hover:shadow-xl hover:scale-105">
                                            📷 Changer photo
                                            <input type="file" accept="image/*" className="hidden"
                                                   onChange={handleFileChange}/>
                                        </label>
                                        <button onClick={() => setEditDialogOpen(true)}
                                                className="px-5 py-2.5 rounded-xl border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 text-sm font-semibold transition-all hover:scale-105">
                                            ✏️ Modifier
                                        </button>
                                    </div>
                                    <button onClick={() => setDeleteDialogOpen(true)}
                                            className="mt-4 w-full px-5 py-2.5 rounded-xl border-2 border-red-500 text-red-600 hover:bg-red-50 font-semibold transition-all hover:scale-105">
                                        🗑️ Supprimer profil
                                    </button>
                                </div>
                            </div>

                            {/* Colonne droite - Informations */}
                            <div className="flex-1 flex flex-col gap- lg:ml-4">

                                {/* En-tête avec nom */}
                                <div className="text-center lg:text-left mt-4 lg:mt-0">
                                    <h1 className="text-5xl font-bold text-gray-900 tracking-tight">
                                        {currentUser?.name} {currentUser?.lastname}
                                    </h1>
                                    <p className="text-gray-500 text-2xl mt-2 flex items-center justify-center lg:justify-start gap-2 mb-2">
                                        <span className="text-gray-500">@</span>{currentUser?.username ?? "utilisateur"}
                                    </p>
                                </div>

                                {/* Grille des statistiques */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">

                                    {/* Badge principal */}
                                    <div
                                        className="md:col-span-2 flex items-center gap-4 px-6 py-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 shadow-md hover:shadow-lg transition-shadow">
                                        <div
                                            className="flex-shrink-0 w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                            <span className="text-4xl">{getXpBadge(totalXpFromChallenges ?? 0)}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span
                                                className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Badge Principal</span>
                                            <span className="text-lg font-bold text-gray-900 mt-1">Éco-contributeur actif</span>
                                            <span className="text-xs text-emerald-700 mt-0.5">Niveau {getLevel(totalXpFromChallenges ?? 0).name}</span>
                                        </div>
                                    </div>

                                    {/* XP */}
                                    <div
                                        className="flex flex-col items-center justify-center px-6 py-5 rounded-2xl bg-gradient-to-br from-amber-50 to-yellow-50 border border-amber-200 shadow-md hover:shadow-lg transition-shadow">
                                        <span className="text-amber-700 font-bold text-xs uppercase tracking-wider">Points XP</span>
                                        <div className="flex items-center gap-2 mt-2">
                                            <span
                                                className="text-3xl font-black text-amber-900">{totalXpFromChallenges ?? 0}</span>
                                            <span className="text-2xl">⭐</span>
                                        </div>
                                        <div className="w-full bg-amber-200 rounded-full h-2 mt-3">
                                            <div
                                                className="bg-gradient-to-r from-amber-400 to-yellow-400 h-2 rounded-full"
                                                style={{width: `${getProgressPercentage(totalXpFromChallenges ?? 0)}%`}}></div>
                                        </div>
                                    </div>

                                    {/* Date d'inscription */}
                                    <div
                                        className="md:col-span-3 flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 shadow-md">
                                        <div
                                            className="flex-shrink-0 w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                            <span className="text-2xl">📅</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Membre depuis</span>
                                            <span className="text-base font-bold text-gray-900">
                                                {currentUser?.dateinscription ? new Date(currentUser.dateinscription).toLocaleDateString('fr-FR', {
                                                    day: 'numeric',
                                                    month: 'long',
                                                    year: 'numeric'
                                                }) : "-"}
                                            </span>
                                        </div>
                                        {currentUser?.dateinscription && (
                                            <div className="ml-auto text-sm text-gray-500 font-medium">
                                                🎉 {Math.floor((Date.now() - new Date(currentUser.dateinscription).getTime()) / (1000 * 60 * 60 * 24))} jours
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section badges favoris */}
                    <div className="px-8 pb-10 pt-6 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                <span className="text-yellow-500">⭐</span>
                                Mes badges favoris
                            </h2>
                            <span className="text-sm text-gray-500 font-medium px-3 py-1 bg-gray-100 rounded-full">
                                {favoriteBadges.length}/3
                            </span>
                        </div>

                        {favoriteBadges.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                {favoriteBadges.slice(0, 3).map((badge) => (
                                    <Card
                                        key={badge.idBadge}
                                        className="group relative overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2 border-gray-200 hover:border-transparent"
                                        onClick={() => handleBadgeClick(badge)}
                                    >
                                        <div
                                            className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-teal-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                        <CardContent className="flex flex-col items-center gap-3 p-6 relative">
                                            <div
                                                className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow overflow-hidden">
                                                {favoriteBadgeUrls[badge.idBadge] ? (
                                                    <img
                                                        src={favoriteBadgeUrls[badge.idBadge]!}
                                                        alt={badge.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-4xl">🏆</span>
                                                )}
                                            </div>
                                            <div className="text-center">
                                                <span
                                                    className="font-bold text-lg text-gray-900 block">{badge.name}</span>
                                                <span
                                                    className="text-xs text-gray-500 mt-1 block line-clamp-2">{badge.description || "Badge spécial"}</span>
                                            </div>
                                            <div
                                                className="absolute top-3 right-3 w-3 h-3 bg-emerald-400 rounded-full shadow-lg"></div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="py-12 text-center">
                                <div className="text-6xl mb-4">⭐</div>
                                <p className="text-gray-500 text-lg mb-2">Aucun badge favori pour le moment</p>
                                <p className="text-gray-400 text-sm">Marque tes badges préférés en favoris pour les
                                    afficher ici !</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>
            {/* ========== FIN SECTION PROFIL ========== */}
            <div className="flex justify-center w-full mt-8 px-4">
                <div className="w-full max-w-6xl bg-card border-2 rounded-lg shadow-md p-6">
                    <div className="flex flex-col md:flex-row md:justify-between items-center mb-6 gap-4">
                        <p className="font-semibold text-4xl text-gray-900">Mes communautés</p>
                        {/* Filtres */}
                        <div className="flex gap-2 flex-wrap">
                            <button
                                className={`px-4 py-2 rounded-xl font-semibold transition ${
                                    filter === "all" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-green-100"
                                }`}
                                onClick={() => setFilter("all")}
                            >
                                Tous
                            </button>
                            <button
                                className={`px-4 py-2 rounded-xl font-semibold transition ${
                                    filter === "public" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-green-100"
                                }`}
                                onClick={() => setFilter("public")}
                            >
                                Public
                            </button>
                            <button
                                className={`px-4 py-2 rounded-xl font-semibold transition ${
                                    filter === "private" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-green-100"
                                }`}
                                onClick={() => setFilter("private")}
                            >
                                Privé
                            </button>
                            <button
                                className={`px-4 py-2 rounded-xl font-semibold transition ${
                                    filter === "certified" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-green-100"
                                }`}
                                onClick={() => setFilter("certified")}
                            >
                                Certifié
                            </button>
                        </div>
                    </div>

                    {loadingGroups ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {[...Array(2)].map((_, i) => (
                                <Skeleton key={i} className="w-full h-40 rounded-lg" />
                            ))}
                        </div>
                    ) : !userGroups || userGroups.length === 0 ? (
                        <div className="py-12 text-center text-gray-500">
                            <div className="text-6xl mb-4">🌱</div>
                            <p className="text-lg">Tu n'appartiens à aucune communauté pour le moment</p>
                            <p className="text-sm text-gray-400">Rejoins des communautés pour échanger avec d'autres membres !</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {userGroups
                                .filter((group) => {
                                    if (filter === "all") return true;
                                    if (filter === "public") return group.isPublic;
                                    if (filter === "private") return !group.isPublic;
                                    if (filter === "certified") return group.isCertified;
                                    return true;
                                })
                                .map((group) => (
                                    <Card
                                        key={group.idGroup}
                                        className="border-2 border-green-200 rounded-2xl overflow-hidden hover:scale-105 transition-transform cursor-pointer shadow-sm hover:shadow-lg"
                                    >
                                        <div className="p-4 flex flex-col gap-2">
                                            <h2 className="text-xl font-bold text-gray-900">{group.name}</h2>
                                            <p className="text-sm text-gray-600 line-clamp-3">{group.description || "Pas de description disponible."}</p>
                                            <div className="flex gap-2 mt-2 flex-wrap">
                                                {group.isPublic ? (
                                                    <span className="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Public
                    </span>
                                                ) : (
                                                    <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Privé
                    </span>
                                                )}
                                                {group.isCertified && (
                                                    <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold flex items-center gap-1">
                      <BadgeCheck className="w-3 h-3" /> Certifié
                    </span>
                                                )}
                                            </div>
                                            <NavLink
                                                to={`/groups/${group.idGroup}`}
                                                className="mt-4 px-3 py-2 rounded-xl bg-green-500 text-white text-sm font-medium text-center hover:bg-green-600 transition-colors"
                                            >
                                                Détails
                                            </NavLink>
                                        </div>
                                    </Card>
                                ))}
                        </div>
                    )}
                </div>
            </div>



            {/* --- Section badges --- */}
            <div className="flex justify-center w-full mt-8 px-4">
                <div className="w-full max-w-6xl bg-card border-2 rounded-lg shadow-md p-6">
                    <p className="font-semibold text-4xl mb-8 text-gray-900">Mes badges</p>

                    {loadingBadgeUser ? (
                        <div className="flex gap-4 flex-wrap">
                            {[...Array(4)].map((_, i) => (
                                <Skeleton key={i} className="w-32 h-32 rounded-lg"/>
                            ))}
                        </div>
                    ) : errorBadges ? (
                        <div className="py-8 text-center text-lg text-red-500">{errorBadges}</div>
                    ) : userBadges.length === 0 ? (
                        <div className="py-8 text-center text-gray-500">
                            Tu n'as pas encore de badge. Participe à des défis pour en gagner !
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                            {userBadges.map((badge) => (
                                <Card
                                    key={badge.idBadge}
                                    className="flex flex-col items-center p-4 cursor-pointer transform transition-transform duration-200 hover:scale-110"
                                    onClick={() => handleBadgeClick(badge)}
                                >
                                    <CardContent className="flex flex-col items-center gap-2">
                                        <img
                                            src={badgeUrls[badge.idBadge] || undefined}
                                            alt={badge.name}
                                            className="w-20 h-20 rounded-full object-cover"
                                        />
                                        <span className="font-semibold text-center">{badge.name}</span>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent
                    className="max-w-2xl bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl p-0 border-2 border-emerald-200 overflow-hidden">
                    {/* Header avec dégradé */}
                    <div className="relative h-32 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400">
                        <div className="absolute inset-0 bg-black/10"></div>
                        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
                            <div className="relative">
                                <div
                                    className="w-32 h-32 rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-2xl border-4 border-white overflow-hidden">
                                    {selectedBadge && badgeUrls[selectedBadge.idBadge] ? (
                                        <img
                                            src={badgeUrls[selectedBadge.idBadge]!}
                                            alt={selectedBadge.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-6xl">🏆</span>
                                    )}
                                </div>
                                {localFavorites.has(selectedBadge?.idBadge || 0) && (
                                    <div
                                        className="absolute -top-2 -right-2 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                        <span className="text-2xl">⭐</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contenu */}
                    <div className="px-8 pb-8 pt-20">
                        <DialogTitle
                            className="text-4xl font-black text-center bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-8">
                            {selectedBadge?.name}
                        </DialogTitle>

                        <div className="space-y-6">
                            {/* Description */}
                            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-2xl">📝</span>
                                    <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-wider">Description</h3>
                                </div>
                                <p className="text-gray-700 leading-relaxed">
                                    {selectedBadge?.description || "Pas de description disponible."}
                                </p>
                            </div>

                            {/* Défi associé */}
                            {selectedChallenge && (
                                <div
                                    className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 shadow-md border-2 border-emerald-200">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-2xl">🎯</span>
                                        <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-wider">Défi
                                            associé</h3>
                                    </div>
                                    <h4 className="text-2xl font-black text-gray-900 mb-3">
                                        {selectedChallenge.name}
                                    </h4>
                                    <p className="text-gray-700 leading-relaxed">
                                        {selectedChallenge.description}
                                    </p>
                                </div>
                            )}

                            {/* Stats du badge */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
                                    <span className="text-2xl mb-2 block">📅</span>
                                    <p className="text-xs text-gray-500 uppercase tracking-wide">Obtenu le</p>
                                    <p className="text-sm font-bold text-gray-900">
                                        {selectedBadge?.badgeDate ? new Date(selectedBadge.badgeDate).toLocaleDateString('fr-FR') : "N/A"}
                                    </p>
                                </div>
                                {selectedChallenge && (
                                    <div
                                        className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
                                        <span className="text-2xl mb-2 block">⚡</span>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">XP obtenue</p>
                                        <p className="text-sm font-bold text-amber-600">
                                            {selectedChallenge.experience || 0} XP
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer avec boutons */}
                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={(e) => selectedBadge && handleToggleFavorite(selectedBadge, e as React.MouseEvent)}
                                className="flex-1 px-6 py-3 rounded-xl border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-semibold transition-all hover:scale-105 flex items-center justify-center gap-2"
                            >
                                {localFavorites.has(selectedBadge?.idBadge || 0) ? (
                                    <>⭐ Retirer des favoris</>
                                ) : (
                                    <>☆ Ajouter aux favoris</>
                                )}
                            </button>
                            <DialogClose
                                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 font-semibold transition-all hover:scale-105 shadow-lg">
                                Fermer
                            </DialogClose>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/*Suppresion du compte*/}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="max-w-md bg-white rounded-2xl p-6 border-2 border-red-200 shadow-2xl">
                    <DialogTitle className="text-2xl font-black text-red-600 text-center">
                        ⚠️ Supprimer le profil
                    </DialogTitle>

                    <div className="mt-4 text-center space-y-3">
                        <p className="text-gray-700 font-medium">
                            Es-tu sûr de vouloir supprimer ton profil ?
                        </p>
                        <p className="text-sm text-gray-500">
                            Cette action est <span className="font-bold text-red-600">irréversible</span>.
                            Tous tes badges, défis et données seront définitivement supprimés.
                        </p>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <button onClick={() => setDeleteDialogOpen(false)}
                                className="flex-1 px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold transition">
                            Annuler
                        </button>
                        <button onClick={handleDeleteProfile} disabled={isDeleting}
                                className="flex-1 px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 font-semibold transition disabled:opacity-50">
                            {isDeleting ? "Suppression..." : "Supprimer définitivement"}
                        </button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Affichage du formulaire de modification des données personnelle */}

            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="max-w-md rounded-3xl bg-white p-8 shadow-2xl border-none">
                    <DialogHeader>
                        <DialogTitle
                            className="text-2xl font-black text-center text-emerald-600 flex items-center justify-center gap-2">
                            <UserCircle className="h-7 w-7"/> Mes informations
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6 mt-4">

                        {/* Groupe Nom & Prénom sur une ligne */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <Label htmlFor="name"
                                       className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                                    Nom
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="name"
                                        className="rounded-xl border-slate-200 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        placeholder="Doe"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="lastname"
                                       className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                                    Prénom
                                </Label>
                                <Input
                                    id="lastname"
                                    className="rounded-xl border-slate-200 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                                    value={formData.lastname}
                                    onChange={(e) => setFormData({...formData, lastname: e.target.value})}
                                    placeholder="John"
                                />
                            </div>
                        </div>

                        {/* Pseudo avec icône */}
                        <div className="space-y-1.5">
                            <Label htmlFor="username"
                                   className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                                Nom d'utilisateur
                            </Label>
                            <div className="relative">
                                <BadgeCheck className="absolute left-3 top-2.5 h-5 w-5 text-slate-400"/>
                                <Input
                                    id="username"
                                    className="pl-10 rounded-xl border-slate-200 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                                    value={formData.username}
                                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                                    placeholder="johndoe_92"
                                />
                            </div>
                        </div>

                        {/* Email (Lecture seule stylisée) */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                                Adresse email (non modifiable)
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-slate-400"/>
                                <Input
                                    id="email"
                                    value={currentUser?.email || ""}
                                    disabled
                                    className="pl-10 rounded-xl bg-slate-100 border-transparent text-slate-500 cursor-not-allowed opacity-70"
                                />
                            </div>
                        </div>

                        <div className="relative py-2">
                            <div className="absolute inset-0 flex items-center"><span
                                className="w-full border-t border-slate-100"></span></div>
                            <div className="relative flex justify-center text-xs uppercase"><span
                                className="bg-white px-2 text-slate-400 font-medium">Sécurité</span></div>
                        </div>

                        {/* Section Mot de passe */}
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <Label
                                    className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1 flex justify-between">
                                    Mot de passe <span className="text-emerald-500">Requis</span>
                                </Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400"/>
                                    <Input
                                        id="password"
                                        type="password"
                                        className="pl-10 rounded-xl border-slate-200 focus:ring-emerald-500 focus:border-emerald-500"
                                        value={formData.password}
                                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold uppercase tracking-wider text-slate-500 ml-1">
                                    Confirmation
                                </Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-2.5 h-5 w-5 text-slate-400"/>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        className="pl-10 rounded-xl border-slate-200 focus:ring-emerald-500 focus:border-emerald-500"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Boutons d'actions */}
                    <div className="flex gap-3 mt-10">
                        <Button
                            variant="ghost"
                            onClick={() => setEditDialogOpen(false)}
                            className="flex-1 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all"
                        >
                            Annuler
                        </Button>

                        <Button
                            onClick={handleUpdateDataProfil}
                            className="flex-1 rounded-2xl bg-emerald-500 text-white font-bold hover:bg-emerald-600 shadow-lg shadow-emerald-200 transition-all hover:-translate-y-0.5"
                        >
                            Enregistrer
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

        </div>
    );
}

export default ProfilPage;