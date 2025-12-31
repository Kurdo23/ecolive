import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge as BadgeUI } from "@/components/ui/badge";
import { ArrowLeft, Trophy, Users, Sparkles, Award, TrendingUp } from "lucide-react";
import { UserApi } from "@/api/userService";
import { useBadgeStore } from "@/store/useBadgeStore";
import { useUserStore } from "@/store/useUserRepoStore";
import type { UserProfil } from "@/domain/interfaces/UserProfil";
import type { Badge } from "@/domain/interfaces/Badge";
import defaultAvatar from "@/assets/avatar.png";
import { getXpBadge } from "@/utils/xpBadge";

/**
 * Page de profil public d'un utilisateur
 * Accessible via /user/:id
 */
function UserProfilePage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [user, setUser] = useState<UserProfil | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [userBadges, setUserBadges] = useState<Badge[]>([]);
    const [badgeUrls, setBadgeUrls] = useState<{ [idBadge: number]: string | null }>({});
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [userGroups, setUserGroups] = useState<any[]>([]);

    const currentUser = useUserStore((state) => state.currentUser);
    const fetchBadgeUser = useBadgeStore((state) => state.fetchUserBadges);
    const getUrlBadge = useBadgeStore((state) => state.getUrlBadge);
    const getAvatarUrlFromStore = useUserStore((state) => state.getAvatarUrl);

    // Rediriger si c'est le profil de l'utilisateur connecté
    useEffect(() => {
        if (id === currentUser?.idUser) {
            navigate('/profil');
        }
    }, [id, currentUser, navigate]);

    // Charger les données de l'utilisateur
    useEffect(() => {
        const loadUserData = async () => {
            if (!id) return;

            setIsLoading(true);
            setError(null);

            try {
                // Récupérer les données utilisateur
                const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/users/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${await import('@/api/AuthSessionManager').then(m => m.default.getAccessTokenAsync())}`,
                    },
                });

                if (!response.ok) {
                    throw new Error('Utilisateur introuvable');
                }

                const userData = await response.json();
                setUser(userData);

                // Récupérer l'avatar
                if (userData.avatar) {
                    getAvatarUrlFromStore(userData.avatar);
                    const avatarResult = await UserApi.getAvatarUrl(userData.avatar);
                    if (avatarResult) {
                        setAvatarUrl(avatarResult);
                    }
                }

                // Récupérer les badges publics uniquement
                const badges = await fetchBadgeUser(id);
                const publicBadges = badges.filter(badge => badge.ispublic);
                setUserBadges(publicBadges);

                // Récupérer les URLs des badges
                const urls: { [idBadge: number]: string | null } = {};
                await Promise.all(
                    publicBadges.map(async (badge) => {
                        const url = await getUrlBadge(badge.idbadge);
                        urls[badge.idbadge] = url;
                    })
                );
                setBadgeUrls(urls);

                // Récupérer les groupes publics
                const groupsResponse = await UserApi.fetchUserGroups(id);
                if (groupsResponse.success) {
                    setUserGroups(groupsResponse.groups || []);
                }

            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur lors du chargement du profil');
            } finally {
                setIsLoading(false);
            }
        };

        loadUserData();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
                <div className="max-w-5xl mx-auto space-y-6">
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <Skeleton className="h-40 w-full rounded-2xl" />
                </div>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-6">
                <div className="max-w-5xl mx-auto">
                    <Card className="p-8 text-center">
                        <h2 className="text-2xl font-bold text-red-600 mb-4">Utilisateur introuvable</h2>
                        <p className="text-gray-600 mb-6">{error || 'Cet utilisateur n\'existe pas'}</p>
                        <Button onClick={() => navigate('/ranking')} className="bg-green-600 hover:bg-green-700">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour au classement
                        </Button>
                    </Card>
                </div>
            </div>
        );
    }

    // Fonction pour obtenir le niveau basé sur l'XP
    const getLevel = (xp: number) => {
        if (xp < 50) return { name: "Débutant", color: "from-green-400 to-emerald-500" };
        if (xp < 150) return { name: "Confirmé", color: "from-blue-400 to-cyan-500" };
        if (xp < 300) return { name: "Expert", color: "from-purple-400 to-pink-500" };
        return { name: "Maître", color: "from-orange-400 to-red-500" };
    };

    const level = getLevel(user.xp || 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-12">
            {/* Header avec bannière */}
            <div className="relative h-64 bg-gradient-to-r from-green-500 via-emerald-600 to-teal-600 overflow-hidden">
                {/* Motif de fond animé */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute top-0 -left-4 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
                    <div className="absolute top-0 -right-4 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-1000"></div>
                </div>

                {/* Bouton retour */}
                <div className="relative z-10 p-6">
                    <Button
                        variant="ghost"
                        onClick={() => navigate(-1)}
                        className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm border border-white/30 transition-all duration-300 hover:scale-105"
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour
                    </Button>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="max-w-6xl mx-auto px-6 -mt-32 relative z-20">
                {/* Card profil avec avatar */}
                <Card className="overflow-hidden shadow-2xl border-2 border-white/50 backdrop-blur-sm bg-white/95 transform hover:scale-[1.01] transition-transform duration-300">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                            {/* Avatar avec badge niveau */}
                            <div className="relative flex-shrink-0 group">
                                <div className={`absolute inset-0 bg-gradient-to-r ${level.color} rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300 scale-110`}></div>
                                <img
                                    src={avatarUrl || defaultAvatar}
                                    alt={`Avatar de ${user.username}`}
                                    className="relative w-40 h-40 rounded-full border-4 border-white shadow-2xl object-cover ring-4 ring-gray-100 group-hover:scale-105 transition-transform duration-300"
                                />
                                <div className="absolute -bottom-2 -right-2 text-5xl transform group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">
                                    {getXpBadge(user.xp || 0)}
                                </div>
                            </div>

                            {/* Informations utilisateur */}
                            <div className="flex-1 text-center md:text-left space-y-4">
                                <div>
                                    <h1 className="text-4xl font-black text-gray-900 mb-2 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                                        {user.name} {user.lastname}
                                    </h1>
                                    <p className="text-xl text-gray-600 font-medium">@{user.username}</p>
                                </div>

                                {/* Badge de niveau */}
                                <BadgeUI className={`bg-gradient-to-r ${level.color} text-white border-0 px-4 py-2 text-base font-bold shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-2`}>
                                    <Sparkles className="h-4 w-4" />
                                    {level.name}
                                </BadgeUI>

                                {/* Stats en ligne */}
                                <div className="flex flex-wrap justify-center md:justify-start gap-6 mt-6">
                                    <div className="flex items-center gap-3 bg-gradient-to-br from-green-50 to-emerald-50 px-6 py-3 rounded-xl border-2 border-green-200 shadow-md hover:shadow-lg transition-shadow">
                                        <div className="p-2 bg-green-500 rounded-lg">
                                            <TrendingUp className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-green-700">{user.xp || 0}</div>
                                            <div className="text-xs text-green-600 font-medium">Points XP</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 bg-gradient-to-br from-yellow-50 to-orange-50 px-6 py-3 rounded-xl border-2 border-yellow-200 shadow-md hover:shadow-lg transition-shadow">
                                        <div className="p-2 bg-yellow-500 rounded-lg">
                                            <Trophy className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-yellow-700">{userBadges.length}</div>
                                            <div className="text-xs text-yellow-600 font-medium">Badges</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 bg-gradient-to-br from-purple-50 to-pink-50 px-6 py-3 rounded-xl border-2 border-purple-200 shadow-md hover:shadow-lg transition-shadow">
                                        <div className="p-2 bg-purple-500 rounded-lg">
                                            <Users className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-purple-700">{userGroups.length}</div>
                                            <div className="text-xs text-purple-600 font-medium">Groupes</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Grille de contenu */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
                    {/* Badges - prend 2 colonnes */}
                    <Card className="lg:col-span-2 shadow-xl border-2 border-gray-100 hover:shadow-2xl transition-shadow duration-300 bg-white/90 backdrop-blur-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-lg">
                                    <Award className="h-6 w-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800">Badges publics</h2>
                            </div>

                            {userBadges.length === 0 ? (
                                <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl border-2 border-dashed border-gray-300">
                                    <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                    <p className="text-gray-500 font-medium">Aucun badge public pour le moment</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                    {userBadges.map((badge) => (
                                        <div
                                            key={badge.idbadge}
                                            className="group relative flex flex-col items-center p-4 bg-gradient-to-br from-white to-gray-50 rounded-2xl border-2 border-gray-200 hover:border-yellow-400 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/0 to-orange-500/0 group-hover:from-yellow-400/10 group-hover:to-orange-500/10 rounded-2xl transition-all duration-300"></div>
                                            {badgeUrls[badge.idbadge] ? (
                                                <img
                                                    src={badgeUrls[badge.idbadge]!}
                                                    alt={badge.name}
                                                    className="relative w-16 h-16 object-contain mb-2 group-hover:scale-110 transition-transform duration-300"
                                                />
                                            ) : (
                                                <div className="relative w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full mb-2 animate-pulse" />
                                            )}
                                            <p className="relative text-xs font-semibold text-center text-gray-700 line-clamp-2 group-hover:text-yellow-700 transition-colors">
                                                {badge.name}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Groupes - prend 1 colonne */}
                    <Card className="shadow-xl border-2 border-gray-100 hover:shadow-2xl transition-shadow duration-300 bg-white/90 backdrop-blur-sm">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg">
                                    <Users className="h-6 w-6 text-white" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800">Groupes</h2>
                            </div>

                            {userGroups.length === 0 ? (
                                <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl border-2 border-dashed border-gray-300">
                                    <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 text-sm font-medium">Aucun groupe</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {userGroups.map((group) => (
                                        <div
                                            key={group.idGroup}
                                            className="group p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 hover:border-purple-400 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 cursor-pointer"
                                        >
                                            <h3 className="font-bold text-gray-900 mb-1 group-hover:text-purple-700 transition-colors flex items-center gap-2">
                                                <div className="w-2 h-2 bg-purple-500 rounded-full group-hover:scale-125 transition-transform"></div>
                                                {group.name}
                                            </h3>
                                            {group.description && (
                                                <p className="text-sm text-gray-600 line-clamp-2 pl-4">{group.description}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default UserProfilePage;
