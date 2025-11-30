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
            <div className="flex flex-row items-center justify-center">
                <div className="flex flex-col items-center w-2xl h-100 bg-card border-2 rounded-lg p-6 shadow-md m-4">
                    <p className="font-semibold text-4xl m-4"> {user?.name} {user?.username} </p>
                    <p className="font-semibold text-2xl m-1"> Badge : </p>
                    <p className="text-9xl m-2"> 🌳</p>
                </div>

                <div className="flex flex-col items-center w-2xl h-100 bg-card border-2 rounded-lg p-6 shadow-md m-4">
                    <p className="font-semibold text-4xl m-4"> Photo de profil </p>
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"
                        alt="Terre"
                        className="w-50 h-50 rounded-full shadow-md m-4"
                    />
                    <div className="flex space-x-6">
                        <button
                            className="px-3 py-2 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors">
                            Importer une autre photo
                        </button>
                        <button
                            className="px-3 py-2 rounded-lg bg-[#77DD77] text-white hover:text-[#112A46] flex items-center gap-2 justify-center transition-colors">
                            Modifier mes données personnelles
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
