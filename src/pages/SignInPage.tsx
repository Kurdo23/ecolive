import {useEffect, useState} from "react";
import {supabase} from "@/api/supabaseClient.ts";
import type {Session} from "@supabase/supabase-js";
import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import Button from "@/components/ui/Button.tsx";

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
                <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                    <p className="text-4xl font-bold mb-6 mt-2">Se connecter</p>
                    <InputSignInUp placeholderInput="Email" typeInput="email"/>
                    <InputSignInUp placeholderInput="Mot de passe" typeInput="password"/>
                    <Button onClickEvent={() => null} textButton="Se connecter"></Button>
                    <Button onClickEvent={signWithGoogle} textButton="Connexion via Google"></Button>
                    <p className="font-semibold text-gray-500 text-sm p-2 m-2">
                        Vous avez déjà un compte ? <span className="text-blue-500">Se connecter</span>
                    </p>
                </div>
            </>
        )
    } else {
        return <Button textButton={"Se déconnecter"} onClickEvent={signOut}></Button>
    }
}

export default SignInPage
