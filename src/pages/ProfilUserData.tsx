import {NavLink, useNavigate} from "react-router-dom";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import {LogIn} from "lucide-react"
import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";
import React, {useState, useEffect} from "react";
import {useUserStore} from "@/store/useUserRepoStore.ts";
import {useAuthStore} from "@/store/useAuthContextStore.ts";
function ProfilUserData() {

    const [email, setEmail] = useState("");
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [pseudo, setPseudo] = useState("");
    const [mdp, setMdp] = useState("");
    const [mdpConf, setMdpConf] = useState("");

    const updateUser = useUserStore((state) => state.updateUser)
    const updatePassword = useAuthStore((state) => state.updatePassword);
    const fetchUser = useUserStore((state) => state.fetchUser);
    const user = useUserStore((state) => state.currentUser);
    const session = useAuthStore((state) => state.session)
    const navigate = useNavigate();

    useEffect(() => {
        if(session?.user.id && session.access_token){
            fetchUser(session.user.id ,session.access_token);
        }
    }, [fetchUser, session?.user.id, session?.access_token]);

    useEffect(() => {
        if (user && email === "" && nom === "" && prenom === "" && pseudo === "") {
            setEmail(user.email || "");
            setNom(user.lastname || "");
            setPrenom(user.name || "");
            setPseudo(user.username || "");
        }
    }, [user]);


    const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();


        if(mdp !== mdpConf){
            alert("Les mots de passe ne correspondent pas !");
            return;
        }

        if (mdp.length < 6) {
            alert("Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }

        if(mdp === mdpConf){
            if(user?.idUser && session?.access_token ) {
                const userProfilUpdated: UserProfil = {
                    idUser: user.idUser,
                    name: nom,
                    lastname: prenom,
                    email: email,
                    username: pseudo,
                    isadmin: false,
                    dateinscription: user?.dateinscription,
                    lastmodified: new Date(),
                    last_sign_in_at: user?.last_sign_in_at,
                    isSoftDelete: false,
                    xp: user?.xp,
                    avatar: user?.avatar
                };

                updateUser(userProfilUpdated, session.access_token);
                updatePassword(mdp);

                alert("Compte bien modifié")
                navigate("/profil");

            }
        }

    }

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-md bg-white/90 border border-gray-200 shadow-xl rounded-2xl p-8 backdrop-blur-sm">

                <p className="text-3xl font-extrabold text-gray-800 text-center mb-8">
                    Modifier vos données
                </p>

                <form className="flex flex-col items-center gap-4" onSubmit={handleUpdate}>

                    {/* Email (non modifiable) */}
                    <div className="flex flex-col w-full items-center">
                        <div className="flex flex-row ">
                            <label htmlFor="email" className="text-gray-700 font-semibold mb-1 mr-2">Email</label>
                            <span className="text-gray-500 text-sm mt-1">(non modifiable)</span>
                        </div>
                        <InputSignInUp
                            typeInput="email"
                            placeholderInput="Email"
                            id="email"
                            name="email"
                            value={email}
                            onChange={() => {}}
                            readOnly
                        />
                    </div>

                    {/* Nom */}
                    <div className="flex flex-col w-full items-center">
                        <label htmlFor="nom" className="text-gray-700 font-semibold mb-1">Nom</label>
                        <InputSignInUp
                            typeInput="text"
                            placeholderInput="Nom"
                            id="nom"
                            name="nom"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                        />
                    </div>

                    {/* Prénom */}
                    <div className="flex flex-col w-full items-center">
                        <label htmlFor="prenom" className="text-gray-700 font-semibold mb-1">Prénom</label>
                        <InputSignInUp
                            typeInput="text"
                            placeholderInput="Prénom"
                            id="prenom"
                            name="prenom"
                            value={prenom}
                            onChange={(e) => setPrenom(e.target.value)}/>
                    </div>

                    {/* Pseudo */}
                    <div className="flex flex-col w-full items-center">
                        <label htmlFor="pseudo" className="text-gray-700 font-semibold mb-1">Pseudo</label>
                        <InputSignInUp
                            typeInput="text"
                            placeholderInput="Pseudo"
                            id="pseudo"
                            name="pseudo"
                            value={pseudo}
                            onChange={(e) => setPseudo(e.target.value)}/>
                    </div>

                    {/* Mot de passe */}
                    <div className="flex flex-col w-full items-center">
                        <label htmlFor="mdp" className="text-gray-700 font-semibold mb-1">Mot de passe</label>
                        <InputSignInUp
                            typeInput="password"
                            placeholderInput="Mot de passe"
                            id="mdp"
                            name="mdp"
                            value={mdp}
                            onChange={(e) => setMdp(e.target.value)}/>
                    </div>

                    {/* Confirmation mot de passe */}
                    <div className="flex flex-col w-full items-center">
                        <label htmlFor="mdpConf" className="text-gray-700 font-semibold mb-1">Confirmer le mot de passe</label>
                        <InputSignInUp
                            typeInput="password"
                            placeholderInput="Confirmer le mot de passe"
                            id="mdpConf"
                            name="mdpConf"
                            value={mdpConf}
                            onChange={(e) => setMdpConf(e.target.value)}
                        />
                    </div>

                    {/* Boutons */}
                    <div className="mt-4 w-full flex justify-center">
                        <ButtonEvent textButton="Modifier mon compte" typeButton="submit" />
                    </div>
                    <div className="mt-2 w-full flex justify-center">
                        <NavLink
                            to="/profil"
                            className="flex items-center gap-1 text-pink-600 font-semibold hover:text-pink-700 transition-colors"
                        >
                            <LogIn className="w-5 h-5" />
                            Retour au profil
                        </NavLink>
                    </div>
                </form>

            </div>
        </div>
    );
}

export default ProfilUserData;
