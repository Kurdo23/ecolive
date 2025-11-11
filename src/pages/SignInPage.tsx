import {useEffect, useState} from "react";
import {supabase} from "@/api/supabaseClient.ts";
import type {Session} from "@supabase/supabase-js";
import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import Button from "@/components/ui/ButtonEvent.tsx";
import {LogIn} from "lucide-react";
import {NavLink} from "react-router-dom";

function SignInPage() {

    const [session, setSession] = useState<Session | null>(null);
    useEffect(() => {
        supabase.auth.getSession().then(({data: {session}}) => {
            setSession(session)
        })
        const {
            data: {subscription},
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })
        return () => subscription.unsubscribe()
    }, [])

    const signOut = async () => {
        await supabase.auth.signOut();
    }

    const signWithGoogle = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google"
        })
    }

    if (!session) {
        return (
            <>
                <div className="flex flex-col items-center justify-center min-h-screen ">
                    <div className="flex flex-col items-center w-full max-w-md bg-white border-2 rounded-lg p-6 shadow-md">
                        <p className="text-4xl font-bold mb-6 mt-2 text-center">Se connecter</p>
                        <InputSignInUp placeholderInput="Email" typeInput="email"/>
                        <InputSignInUp placeholderInput="Mot de passe" typeInput="password"/>
                        <Button onClickEvent={() => null} textButton="Se connecter"/>
                        <Button onClickEvent={signWithGoogle} textButton="Connexion via Google"/>
                        <p className="flex items-center justify-center gap-1 font-semibold text-gray-500 text-sm mt-4">
                            Vous n'avez pas de compte ?
                            <NavLink to="/signup" className="flex items-center gap-1 text-blue-500 ml-1">
                                <LogIn className="w-5 h-5" />
                                Créer un compte
                            </NavLink>
                        </p>
                    </div>
                </div>

            </>
        )
    } else {
        return <Button textButton={"Se déconnecter"} onClickEvent={signOut}></Button>
    }
}

export default SignInPage;