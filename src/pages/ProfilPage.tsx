import {NavLink} from "react-router-dom";
import {useAuthStore} from "@/store/useAuthContextStore.ts";
import {useUserStore} from "@/store/useUserRepoStore.ts";
import {useEffect} from "react";

function ProfilPage() {

    const session = useAuthStore((state) => state.session);
    const fetchUser = useUserStore((state) => state.fetchUser);
    const user = useUserStore((state) => state.currentUser);

    useEffect(() => {
        if (session?.user?.id) {
            fetchUser(session.user.id, session.access_token);
        }
    }, [session?.user.id, fetchUser, session?.access_token]);

    return (
        <div className="flex flex-col">
            {/* Info utilisateur */}
            {/* Info utilisateur */}
            <div className="flex flex-row items-center justify-center space-x-6">
                {/* Card utilisateur */}
                <div className="flex flex-col items-center w-96 bg-card border-2 rounded-xl p-6 shadow-lg">
                    <h1 className="text-3xl font-bold text-gray-900">{user?.name} {user?.lastname}</h1>
                    <p className="text-lg text-gray-600 mt-1">@{user?.username}</p>
                    <div className="mt-4 flex flex-col items-center">
                        <span className="font-semibold text-md text-gray-700">Badge :</span>
                        <span className="text-6xl mt-1">🌳</span>
                    </div>

                    {/* Statistiques ou infos supplémentaires */}
                    <div className="mt-6 flex justify-center gap-4 w-full">
                        <div
                            className="flex flex-col items-center bg-green-100 border border-green-200 rounded-lg px-4 py-2 shadow-sm">
                            <span className="text-green-800 font-semibold text-sm">XP</span>
                            <div className="flex items-center gap-1 mt-1">
                                <span className="text-green-900 font-bold text-lg">{user?.xp ?? 0}</span>
                                <span className="text-yellow-400 text-lg">⭐</span>
                            </div>
                        </div>

                        {/* Date d'inscription */}
                        <div
                            className="flex flex-col items-center bg-blue-100 border border-blue-200 rounded-lg px-4 py-2 shadow-sm">
                            <span className="text-blue-800 font-semibold text-sm">Inscrit le</span>
                            <span className="text-blue-900 font-bold text-lg">{user?.dateinscription ? new Date(user.dateinscription).toLocaleDateString() : "-"}</span>
                        </div>
                    </div>
                </div>

                {/* Photo de profil */}
                <div className="flex flex-col items-center w-96 bg-card border-2 rounded-xl p-6 shadow-lg">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-4">Photo de profil</h2>
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"
                        alt="Photo utilisateur"
                        className="w-40 h-40 rounded-full shadow-md mb-4"
                    />
                    <div className="flex space-x-4">
                        <button
                            className="px-4 py-2 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] transition-colors">
                            Importer
                        </button>
                        <button
                            className="px-4 py-2 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] transition-colors">
                            Modifier
                        </button>
                    </div>
                </div>
            </div>


            {/* Table des communautés */}
            <div
                className="flex flex-col items-center justify-center max-w-9xl h-100 bg-card border-2 rounded-lg shadow-md m-4">
                <p className="font-semibold text-4xl mb-10"> Mes communautés</p>
                <table className="w-full">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Nom de la communauté</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Nombre d'utilisateurs</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Statut de la communauté</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Détail</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Action</th>
                    </tr>
                    </thead>
                    <tbody>

                    <tr className="bg-white border-b-2 border-gray-200">
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700">
                            <NavLink
                                to="/login"
                                className="px-3 py-2 w-30 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors"
                            >
                                Détails
                            </NavLink>
                        </td>
                        <td className="p-3 text-sm text-gray-700">
                            <button
                                className="px-3 py-2 w-30 rounded-lg bg-[#AA0000] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors">
                                Quitter
                            </button>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
            {/* Table des communautés */}
            <div
                className="flex flex-col items-center justify-center max-w-9xl h-100 bg-card border-2 rounded-lg shadow-md m-4">
                <p className="font-semibold text-4xl mb-10"> Mes Badges</p>
                <table className="w-full">
                    <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Nom du badge</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Date d'obtention</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Description</th>
                        <th className="p-3 text-sm font-semibold tracking-wide text-left">Action</th>
                    </tr>
                    </thead>
                    <tbody>

                    <tr className="bg-white border-b-2 border-gray-200">
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700"></td>
                        <td className="p-3 text-sm text-gray-700">
                            <NavLink
                                to="/login"
                                className="px-3 py-2 w-30 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors"
                            >
                                Détails
                            </NavLink>
                        </td>
                        <td className="p-3 text-sm text-gray-700">
                            <button
                                className="px-3 py-2 w-30 rounded-lg bg-[#AA0000] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors">
                                Quitter
                            </button>
                        </td>
                    </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ProfilPage;
