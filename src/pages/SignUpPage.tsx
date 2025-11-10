import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import Button from "@/components/ui/Button.tsx";

function SignUpPage() {
    return (
        <>
            <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                <p className="text-4xl font-bold mb-6 mt-2">Crée ton compte</p>
                <InputSignInUp placeholderInput="Email" typeInput="email"/>
                <InputSignInUp placeholderInput="Votre nom" typeInput="text"/>
                <InputSignInUp placeholderInput="Votre prénom" typeInput="text"/>
                <InputSignInUp placeholderInput="Votre pseudo" typeInput="text"/>
                <InputSignInUp placeholderInput="Mot de passe" typeInput="password"/>
                <InputSignInUp placeholderInput="Confirmer mot de passe" typeInput="password"/>
                <Button onClickEvent={() => null} textButton="Créer mon compte"></Button>
                <p className="font-semibold text-gray-500 text-sm p-2 m-2">
                    Vous avez déjà un compte ? <span className="text-blue-500">Se connecter</span>
                </p>
            </div>
        </>
    )
}

export default SignUpPage;
