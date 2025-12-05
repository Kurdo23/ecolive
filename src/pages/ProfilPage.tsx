import {NavLink} from "react-router-dom";
import {useAuthStore} from "@/store/useAuthContextStore.ts";
import {useUserStore} from "@/store/useUserRepoStore.ts";
import {useEffect} from "react";
import {useBadgeStore} from "@/store/useBadgeStore.ts";
import {Skeleton} from "@/components/ui/skeleton.tsx";

function ProfilPage() {
    const session = useAuthStore((state) => state.session);
    const fetchUser = useUserStore((state) => state.fetchUser);
    const fetchUserAvatar = useUserStore((state) => state.getAvatarUrl);

    const fetchBadgeUser = useBadgeStore((state) => state.fetchUserBadges)
    const avatarUrl = useUserStore((state) => state.avatarUrl);

    const badges = useBadgeStore((state) => state.badges);
    const isLoadingBadges = useBadgeStore((state) => state.isLoading);
    const errorBadges = useBadgeStore((state) => state.error);

    const user = useUserStore((state) => state.currentUser);

    console.log(avatarUrl)

    useEffect(() => {
        if (session?.user?.id) {
            fetchUser(session.user.id, session.access_token);
        }
    }, [session?.user.id, fetchUser, session?.access_token]);

    useEffect(() => {
        if (session?.user.id) {
            fetchBadgeUser(session.user.id, session.access_token);
        }
    }, [session?.user.id, fetchBadgeUser, session?.access_token]);

    useEffect(() => {
        if (session?.user.id) {
            fetchUserAvatar(session?.user.id);
        }
    }, [fetchUserAvatar, session?.user.id]);

    return (
        <div className="flex flex-col">
            {/* Info utilisateur + Photo */}
            <div className="w-full flex justify-center mt-8 px-4">
                <div className="w-full max-w-4xl bg-card border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                    {/* Bandeau haut */}
                    <div className="h-28 bg-gradient-to-r from-green-400 via-emerald-400 to-blue-400"/>
                    <div className="px-6 pb-6 -mt-16 flex flex-col md:flex-row items-center md:items-start gap-6">
                        {/* Avatar + boutons */}
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                <img
                                    src={avatarUrl ?? "https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"}
                                    alt="Photo utilisateur"
                                    className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-lg object-cover"
                                />
                                <span
                                    className="absolute bottom-1 right-1 inline-flex h-4 w-4 rounded-full bg-green-400 border-2 border-white"/>
                            </div>

                            <div className="flex mt-4 space-x-3">
                                <button
                                    className="px-4 py-2 rounded-lg bg-[#77DD77] text-white hover:bg-green-500 hover:text-[#112A46] text-sm font-medium transition-colors">
                                    Importer
                                </button>
                                <button
                                    className="px-4 py-2 rounded-lg border border-[#77DD77] text-[#112A46] hover:bg-[#77DD77] hover:text-white text-sm font-medium transition-colors">
                                    Modifier
                                </button>
                            </div>
                        </div>

                        {/* Infos utilisateur + stats */}
                        <div className="flex-1 flex flex-col items-center md:items-start gap-4">
                            {/* Nom + pseudo */}
                            <div className="text-center md:text-left">
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                    {user?.name} {user?.lastname}
                                </h1>
                                <p className="text-gray-500 text-sm md:text-base mt-1">
                                    @{user?.username ?? "utilisateur"}
                                </p>
                            </div>

                            {/* Ligne badge + meta */}
                            <div className="flex flex-col md:flex-row items-center md:items-center gap-4 w-full">
                                {/* Badge principal */}
                                <div
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-100 shadow-sm w-full md:w-auto">
                                    <span className="text-4xl">🌳</span>
                                    <div className="flex flex-col">
                    <span className="text-sm font-semibold text-emerald-800">
                      Badge principal
                    </span>
                                        <span className="text-xs text-emerald-700">
                      Eco-contributeur actif
                    </span>
                                    </div>
                                </div>

                                {/* Infos rapides */}
                                <div className="flex flex-1 justify-center md:justify-end gap-4">
                                    <div
                                        className="flex flex-col items-center bg-green-50 border border-green-200 rounded-xl px-4 py-2 shadow-sm min-w-[110px]">
                    <span className="text-green-800 font-semibold text-xs uppercase tracking-wide">
                      XP
                    </span>
                                        <div className="flex items-center gap-1 mt-1">
                      <span className="text-green-900 font-bold text-lg">
                        {user?.xp ?? 0}
                      </span>
                                            <span className="text-yellow-400 text-lg">⭐</span>
                                        </div>
                                    </div>

                                    <div
                                        className="flex flex-col items-center bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 shadow-sm min-w-[140px]">
                    <span className="text-blue-800 font-semibold text-xs uppercase tracking-wide">
                      Inscrit le
                    </span>
                                        <span className="text-blue-900 font-bold text-sm mt-1">
                      {user?.dateinscription
                          ? new Date(
                              user.dateinscription
                          ).toLocaleDateString()
                          : "-"}
                    </span>
                                    </div>
                                </div>
                            </div>

                            {/* Petite description / placeholder */}
                            <p className="text-gray-600 text-sm md:text-base mt-2 text-center md:text-left">
                                Profil engagé pour la planète. Complète ton profil et rejoins
                                des communautés pour débloquer de nouveaux badges.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Table des communautés */}
            <div className="flex justify-center w-full mt-8 px-4">
                <div className="w-full max-w-6xl bg-card border-2 rounded-lg shadow-md p-6">
                    <p className="font-semibold text-4xl mb-8 text-gray-900">
                        Mes communautés
                    </p>
                    <div className="overflow-x-auto w-full">
                        <table className="w-full border-collapse rounded-lg overflow-hidden shadow-md">
                            <thead className="bg-green-200 text-gray-900">
                            <tr>
                                <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                    Nom de la communauté
                                </th>
                                <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                    Nombre d'utilisateurs
                                </th>
                                <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                    Statut de la communauté
                                </th>
                                <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                    Détail
                                </th>
                                <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                    Action
                                </th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr className="bg-white hover:bg-green-50 transition-colors border-b">
                                <td className="p-4 text-sm text-gray-700">
                                    🌿 Green Lovers
                                </td>
                                <td className="p-4 text-sm text-gray-700">123</td>
                                <td className="p-4 text-sm text-gray-700">Active</td>
                                <td className="p-4 text-sm text-gray-700">
                                    <NavLink
                                        to="/details"
                                        className="px-3 py-2 rounded-md bg-[#77DD77] text-white hover:bg-green-600 transition-colors"
                                    >
                                        Détails
                                    </NavLink>
                                </td>
                                <td className="p-4 text-sm text-gray-700">
                                    <button
                                        className="px-3 py-2 rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors">
                                        Quitter
                                    </button>
                                </td>
                            </tr>
                            <tr className="bg-gray-50 hover:bg-green-50 transition-colors">
                                <td className="p-4 text-sm text-gray-700">
                                    🌻 Eco Friendly
                                </td>
                                <td className="p-4 text-sm text-gray-700">87</td>
                                <td className="p-4 text-sm text-gray-700">Inactive</td>
                                <td className="p-4 text-sm text-gray-700">
                                    <NavLink
                                        to="/details"
                                        className="px-3 py-2 rounded-md bg-[#77DD77] text-white hover:bg-green-600 transition-colors"
                                    >
                                        Détails
                                    </NavLink>
                                </td>
                                <td className="p-4 text-sm text-gray-700">
                                    <button
                                        className="px-3 py-2 rounded-md bg-red-500 text-white hover:bg-red-600 transition-colors">
                                        Quitter
                                    </button>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Table des badges */}
            <div className="flex justify-center w-full mt-8 px-4">
                <div className="w-full max-w-6xl bg-card border-2 rounded-lg shadow-md p-6">
                    <p className="font-semibold text-4xl mb-8 text-gray-900">
                        Mes badges
                    </p>
                    <div className="overflow-x-auto w-full">
                        {isLoadingBadges ? (
                            <table className="w-full border-collapse rounded-lg overflow-hidden shadow-md">
                                <thead className="bg-blue-200 text-gray-900">
                                <tr>
                                    <th className="p-4">
                                        <Skeleton className="h-6 w-32"/>
                                    </th>
                                    <th className="p-4">
                                        <Skeleton className="h-6 w-32"/>
                                    </th>
                                    <th className="p-4">
                                        <Skeleton className="h-6 w-32"/>
                                    </th>
                                    <th className="p-4">
                                        <Skeleton className="h-6 w-20"/>
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                    <tr className="bg-white">
                                        <td className="p-4">
                                            <Skeleton className="h-6 w-48"/>
                                        </td>
                                        <td className="p-4">
                                            <Skeleton className="h-6 w-32"/>
                                        </td>
                                        <td className="p-4">
                                            <Skeleton className="h-6 w-64"/>
                                        </td>
                                        <td className="p-4">
                                            <Skeleton className="h-6 w-20"/>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        ) : errorBadges ? (
                            <div className="py-8 text-center text-lg text-red-500">
                                {errorBadges}
                            </div>
                        ) : badges.length === 0 ? (
                            <div className="py-8 text-center text-gray-500">
                                Tu n’as pas encore de badge. Participe à des défis pour en
                                gagner !
                            </div>
                        ) : (
                            <table className="w-full border-collapse rounded-lg overflow-hidden shadow-md">
                                <thead className="bg-blue-200 text-gray-900">
                                <tr>
                                    <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                        Nom du badge
                                    </th>
                                    <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                        Date d'obtention
                                    </th>
                                    <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                        Description
                                    </th>
                                    <th className="p-4 text-sm font-semibold tracking-wide text-left">
                                        Action
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {badges.map((badge) => (
                                    <tr
                                        key={badge.idBadge}
                                        className="bg-white hover:bg-blue-50 transition-colors border-b"
                                    >
                                        <td className="p-4 text-sm text-gray-700">
                                            {badge.name}
                                        </td>
                                        <td className="p-4 text-sm text-gray-700">
                                            {badge.badgeDate
                                                ? new Date(
                                                    badge.badgeDate
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td className="p-4 text-sm text-gray-700">
                                            {badge.description || "-"}
                                        </td>
                                        <td className="p-4 text-sm text-gray-700">
                                            <NavLink
                                                to={`/details-badge/${badge.idBadge}`}
                                                className="px-3 py-2 rounded-md bg-[#77DD77] text-white hover:bg-green-600 transition-colors"
                                            >
                                                Détails
                                            </NavLink>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfilPage;
