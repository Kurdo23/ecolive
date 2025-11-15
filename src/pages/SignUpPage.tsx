import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import { useAuthStore } from "@/store/useAuthContextStore.ts";

function SignUpPage() {
    const [email, setEmail] = useState("");
    const [nom, setNom] = useState("");
    const [prenom, setPrenom] = useState("");
    const [pseudo, setPseudo] = useState("");
    const [mdp, setMdp] = useState("");
    const [mdpConf, setMdpConf] = useState("");

    const signUp = useAuthStore((state) => state.signUp);
    const navigate = useNavigate();

    /**
     * Méthode qui gère la création d'un compte utilisateur.
     *
     * La page récolte le nom, prénom, email, pseudo et mot de passe de l'utilisateur et crée un compte
     *
     * @param e c'est l'événement déclenché lors de la soumission du formulaire, il est utilisé pour empêcher la page
     * de se rafraichir et d''afficher un message sur le succès de la création du compte ou non.
     */

    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (mdp !== mdpConf) {
            alert("Les mots de passe ne correspondent pas !");
            return;
        }

        await signUp(email, mdp);

        /**
         * La page Zustand useAuthStore récupère les erreurs lors d'une opération avec la BD, si c'est le cas
         * alors cette erreur sera affiché
         */
        const storeError = useAuthStore.getState().error;
        if (!storeError) {
            alert("Compte créé avec succès !");
            navigate("/");
        }else{
            alert("Une erreur est survenue lors de la création du compte, veuillez recommencer.")
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                <p className="text-4xl font-bold mb-6 mt-2">Crée ton compte</p>

                <form className="flex flex-col items-center" onSubmit={handleSignUp}>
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
                        placeholderInput="Votre nom"
                        id="nom"
                        name="nom"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Votre prénom"
                        id="prenom"
                        name="prenom"
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Votre pseudo"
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
                        placeholderInput="Confirmer mot de passe"
                        id="mdpConf"
                        name="mdpConf"
                        value={mdpConf}
                        onChange={(e) => setMdpConf(e.target.value)}
                    />
                    <ButtonEvent textButton="Créer mon compte" typeButton="submit" />
                </form>


                <p className="flex items-center justify-center gap-1 font-semibold text-gray-500 text-sm mt-4">
                    Vous avez un compte ?
                    <NavLink to="/signin" className="flex items-center gap-1 text-blue-500 ml-1">
                        <LogIn className="w-5 h-5" />
                        Se connecter
                    </NavLink>
                </p>
            </div>
        </div>
    );
}

export default SignUpPage;
