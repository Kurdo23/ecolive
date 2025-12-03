import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import type {UserProfil} from "@/domain/interfaces/UserProfil.ts";

function SignUpPage() {
    const [email, setEmail] = useState("");
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [pseudo, setPseudo] = useState("");
    const [mdp, setMdp] = useState("");
    const [mdpConf, setMdpConf] = useState("");

    const signUp = useAuthStore((state) => state.signUp);
    const signUpUserData = useUserStore((state) => state.addUser);
    const navigate = useNavigate();
    const session = useAuthStore((state) => state.session);

    /**
     * Permet de gérer l'inscription d'un utilisateur en base de donnée
     *
     * @param e l'événement lors de la soumission du formulaire (évite le refresh lors de la soumission)
     */
    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (mdp !== mdpConf) {
            alert("Les mots de passe ne correspondent pas !");
            return;
        }

        if (mdp.length < 6) {
            alert("Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }


        // Permet l'ajout en BD dans la table User (AUTHENTIFICATION) de Supabase
        const uid = await signUp(email, mdp);

        const userProfil: UserProfil = {
            idUser: uid!,
            name: nom,
            lastname: prenom,
            email: email,
            username: pseudo,
            isadmin: false,
            dateinscription: new Date(),
            lastmodified: new Date(),
            last_sign_in_at: new Date(),
            isSoftDelete: false,
            xp: 0,
            avatar: ""
        };

        // Permet l'ajout en BD dans NOTRE table User (Stockage des données personnel) dans notre BD Supabase
        if (!session?.access_token) {
            alert("Impossible de récupérer la session. Veuillez vous reconnecter.");
            return;
        }
        await signUpUserData(userProfil, session.access_token);

        const storeError = useAuthStore.getState().error;

        if (!storeError) {
            alert("Compte créé avec succès !");
            navigate("/");
        } else {
            alert("Une erreur est survenue lors de la création du compte, veuillez recommencer.");
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-md bg-white/90 border border-gray-200 shadow-xl rounded-2xl p-8 backdrop-blur-sm">

                <p className="text-3xl font-extrabold text-gray-800 text-center mb-8">
                    Crée ton compte
                </p>

                <form className="flex flex-col items-center gap-4" onSubmit={handleSignUp}>
                    <InputSignInUp
                        typeInput="email"
                        placeholderInput="Email"
                        id="email"
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Nom"
                        id="nom"
                        name="nom"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                    />

                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Prénom"
                        id="prenom"
                        name="prenom"
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                    />

                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Pseudo"
                        id="pseudo"
                        name="pseudo"
                        value={pseudo}
                        onChange={(e) => setPseudo(e.target.value)}
                    />

                    <InputSignInUp
                        typeInput="password"
                        placeholderInput="Mot de passe"
                        id="mdp"
                        name="mdp"
                        value={mdp}
                        onChange={(e) => setMdp(e.target.value)}
                    />

                    <InputSignInUp
                        typeInput="password"
                        placeholderInput="Confirmer le mot de passe"
                        id="mdpConf"
                        name="mdpConf"
                        value={mdpConf}
                        onChange={(e) => setMdpConf(e.target.value)}
                    />

                    <div className="mt-2">
                        <ButtonEvent textButton="Créer mon compte" typeButton="submit" />
                    </div>
                </form>

                <p className="flex items-center justify-center gap-1 font-medium text-gray-600 text-sm mt-6">
                    Déjà un compte ?
                    <NavLink
                        to="/signin"
                        className="flex items-center gap-1 text-pink-600 font-semibold hover:text-pink-700 transition-colors ml-1"
                    >
                        <LogIn className="w-5 h-5" />
                        Se connecter
                    </NavLink>
                </p>
            </div>
        </div>
    );
}

export default SignUpPage;
