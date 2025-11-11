import React, { useState } from "react";
import {NavLink, useNavigate} from "react-router-dom";
import { LogIn } from "lucide-react";
import { supabase } from "@/api/supabaseClient.ts";
import ButtonEvent from "@/components/ui/ButtonEvent.tsx";
import InputSignInUp from "@/components/ui/InputSignInUp.tsx";

function SignUpPage() {
    const [email, setEmail] = useState('');
    const [nom, setNom] = useState('');
    const [prenom, setPrenom] = useState('');
    const [pseudo, setPseudo] = useState('');
    const [mdp, setMdp] = useState('');
    const [mdpConf, setMdpConf] = useState('');
    const navigate = useNavigate();

    const signUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (mdp !== mdpConf) {
            alert("Les mots de passe ne correspondent pas !");
            return;
        }

        const { data, error } = await supabase.auth.signUp({
            email,
            password: mdp
        });

        if (error) {
            alert("Erreur lors de la création du compte : " + error.message);
        } else {
            alert("Compte créé avec succès !");
            navigate("/")
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                <p className="text-4xl font-bold mb-6 mt-2">Crée ton compte</p>
                <form className="flex flex-col items-center" onSubmit={signUp}>
                    <InputSignInUp
                        typeInput="email"
                        placeholderInput="Email"
                        name="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Votre nom"
                        name="nom"
                        id="nom"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Votre prénom"
                        name="prenom"
                        id="prenom"
                        value={prenom}
                        onChange={(e) => setPrenom(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="text"
                        placeholderInput="Votre pseudo"
                        name="pseudo"
                        id="pseudo"
                        value={pseudo}
                        onChange={(e) => setPseudo(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="password"
                        placeholderInput="Mot de passe"
                        name="mdp"
                        id="mdp"
                        value={mdp}
                        onChange={(e) => setMdp(e.target.value)}
                    />
                    <InputSignInUp
                        typeInput="password"
                        placeholderInput="Confirmer mot de passe"
                        name="mdpConf"
                        id="mdpConf"
                        value={mdpConf}
                        onChange={(e) => setMdpConf(e.target.value)}
                    />
                    <ButtonEvent
                        textButton="Créer mon compte"
                        typeButton="submit"
                    />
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
