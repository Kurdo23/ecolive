import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import Button from "@/components/ui/Button.tsx";

function SignUpPage() {
    return (
        <>
            <div className="w-100 flex flex-col items-center bg-white border-2 rounded-xs p-6">
                <p className="text-4xl font-bold mb-6 mt-2">Se connecter</p>

                <InputSignInUp placeholderInput="Email" typeInput="email"/>
                <InputSignInUp placeholderInput="Mot de passe" typeInput="password"/>

                <div className="w-full flex items-center mt-2 mb-4">
                    <input id="checkbox" type="checkbox" className="h-4 ml-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"/>
                    <label htmlFor="checkbox" className="ml-2 text-sm font-medium text-gray-900">
                        Se souvenir de moi
                    </label>
                </div>

                <Button textButton="Se connecter"></Button>
            </div>
        </>
    )
}

export default SignUpPage;
