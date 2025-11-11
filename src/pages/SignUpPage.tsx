import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import Button from "@/components/ui/ButtonEvent.tsx";
import {NavLink} from "react-router-dom";
import {LogIn} from "lucide-react";

function SignUpPage() {
    return (
        <>
            <div className="flex flex-col items-center justify-center min-h-screen ">
                <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                    <p className="text-4xl font-bold mb-6 mt-2">Crée ton compte</p>
                    <InputSignInUp placeholderInput="Email" typeInput="email"/>
                    <InputSignInUp placeholderInput="Votre nom" typeInput="text"/>
                    <InputSignInUp placeholderInput="Votre prénom" typeInput="text"/>
                    <InputSignInUp placeholderInput="Votre pseudo" typeInput="text"/>
                    <InputSignInUp placeholderInput="Mot de passe" typeInput="password"/>
                    <InputSignInUp placeholderInput="Confirmer mot de passe" typeInput="password"/>
                    <Button onClickEvent={() => null} textButton="Créer mon compte"></Button>
                    <p className="flex items-center justify-center gap-1 font-semibold text-gray-500 text-sm mt-4">
                        Vous avez un compte ?
                        <NavLink to="/signin" className="flex items-center gap-1 text-blue-500 ml-1">
                            <LogIn className="w-5 h-5" />
                            Se connecter
                        </NavLink>
                    </p>
                </div>
            </div>
        </>
    )
}

export default SignUpPage;
