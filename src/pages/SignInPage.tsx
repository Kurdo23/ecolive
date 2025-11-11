import { useState, useEffect } from "react";
import { supabase } from "@/api/supabaseClient.ts";
import type { Session } from "@supabase/supabase-js";
import { useNavigate, NavLink } from "react-router-dom";
import { LogIn } from "lucide-react";
import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ButtonEvent.tsx";

function SignInPage() {
    const [session, setSession] = useState<Session | null>(null);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        // récupère la session actuelle
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            setError(error.message);
        } else {
            setError("");
            navigate("/");
        }
    };


    const signWithGoogle = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google"
        });
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setSession(null);
    };

    if (!session) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="flex flex-col items-center w-full max-w-md bg-white border-2 rounded-lg p-6 shadow-md">
                    <p className="text-4xl font-bold mb-6 mt-2 text-center">Se connecter</p>
                    {error && <p className="text-red-500 mb-2">{error}</p>}
                    <form className="flex flex-col items-center" onSubmit={signIn}>
                        <InputSignInUp
                            typeInput="email"
                            placeholderInput="Email"
                            name="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <InputSignInUp
                            typeInput="password"
                            placeholderInput="Mot de passe"
                            name="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <ButtonEvent textButton="Se connecter" typeButton="submit" />
                    </form>
                    <ButtonEvent textButton="Connexion via Google" onClickEvent={signWithGoogle} />
                    <p className="flex items-center justify-center gap-1 font-semibold text-gray-500 text-sm mt-4">
                        Vous n'avez pas de compte ?
                        <NavLink to="/signup" className="flex items-center gap-1 text-blue-500 ml-1">
                            <LogIn className="w-5 h-5" />
                            Créer un compte
                        </NavLink>
                    </p>
                </div>
            </div>
        );
    } else {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <p className="text-2xl font-bold mb-4">Vous êtes connecté !</p>
                <ButtonEvent textButton="Se déconnecter" onClickEvent={signOut} />
            </div>
        );
    }
}

export default SignInPage;
