import { NavLink, useNavigate } from "react-router-dom";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import { LogIn } from "lucide-react";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import React, { useState, useEffect } from "react";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import {toast} from "sonner";

function SetUpProfil() {
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [pseudo, setPseudo] = useState("");

    const addUser = useUserStore((state) => state.addUser);
    const session = useAuthStore((state) => state.session);
    const accountCompletedSetter = useUserStore((state) => state.setAccountCompleted)

    const navigate = useNavigate();

    // Prévenir si pas de session
    useEffect(() => {
        if (!session?.user.id || !session?.access_token) {
            toast.error("Impossible de récupérer la session. Veuillez vous reconnecter.");
            navigate("/signin");
        }
    }, [navigate]);

    const handleCreateProfile = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!nom || !prenom || !pseudo) {
            toast.error("Veuillez remplir tous les champs obligatoires.");
            return;
        }

        const userProfil: UserProfil = {
            idUser: session!.user.id,
            name: prenom,
            lastname: nom,
            username: pseudo,
            email: session!.user.email!,
            avatar: "",
            isadmin: false,
            dateinscription: new Date(),
            lastmodified: new Date(),
            last_sign_in_at: new Date(),
            isSoftDelete: false,
            xp: 0,
            first_login: false
        };

        try {
            const success = await addUser(userProfil, session!.access_token);
            if (success) {
                accountCompletedSetter(true);
                toast.success("Profil créé avec succès !");
                navigate("/");
            } else {
                toast.error("Erreur lors de la création du profil. Veuillez réessayer.");
            }
        } catch {
            toast.error("Une erreur inattendue est survenue.");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-md bg-white/90 border border-gray-200 shadow-xl rounded-2xl p-8 backdrop-blur-sm">
                <p className="text-3xl font-extrabold text-gray-800 text-center mb-4">
                    Complétez votre profil
                </p>
                <p className="text-center text-gray-600 mb-8">
                    Merci de remplir les informations ci-dessous pour finaliser la création de votre compte.
                </p>

                <form className="flex flex-col items-center gap-4" onSubmit={handleCreateProfile}>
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
                            onChange={(e) => setPrenom(e.target.value)}
                        />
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
                            onChange={(e) => setPseudo(e.target.value)}
                        />
                    </div>

                    {/* Bouton */}
                    <div className="mt-4 w-full flex justify-center">
                        <ButtonEvent textButton="Créer mon profil" typeButton="submit" />
                    </div>

                    <div className="mt-2 w-full flex justify-center">
                        <NavLink
                            to="/"
                            className="flex items-center gap-1 text-pink-600 font-semibold hover:text-pink-700 transition-colors"
                        >
                            <LogIn className="w-5 h-5" />
                            Retour à la page d'accueil
                        </NavLink>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SetUpProfil;
