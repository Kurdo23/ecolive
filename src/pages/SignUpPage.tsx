import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import {toast} from "sonner";
function SignUpPage() {
    const [email, setEmail] = useState("");
    const [mdp, setMdp] = useState("");
    const [mdpConf, setMdpConf] = useState("");

    const signUp = useAuthStore((state) => state.signUp);
    const storeError = useAuthStore((state) => state.error);
    const navigate = useNavigate();

    /**
     * Permet de gérer l'inscription d'un utilisateur en base de donnée
     *
     * @param e l'événement lors de la soumission du formulaire (évite le refresh lors de la soumission)
     */
    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (mdp !== mdpConf) {
            toast.error("Les mots de passe ne correspondent pas !");
            return;
        }

        // Regex pour vérifier mot de passe : min 6 caractères, une majuscule, une minuscule, un chiffre
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
        if (!passwordRegex.test(mdp)) {
            toast.error("Le mot de passe doit contenir au moins 6 caractères, une majuscule, une minuscule et un chiffre.");
            return;
        }

        // Ajout en BD dans la table Auth de Supabase
        await signUp(email, mdp);

        if (!storeError) {
            toast.success("Compte créé avec succès, veuilliez valider votre compte via mail !");
            navigate("/");
        } else {
            toast.error("Une erreur est survenue lors de la création du compte, veuillez recommencer.");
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
