import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { LogIn } from "lucide-react";
import InputSignInUp from "@/components/ui/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ButtonEvent.tsx";
import { useAuthStore } from "@/state/AuthContext.ts";

function SignInPage() {
    const session = useAuthStore((state) => state.session);
    const error = useAuthStore((state) => state.error);

    const signIn = useAuthStore((state) => state.signIn);
    const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
    const logOut = useAuthStore((state) => state.logOut);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await signIn(email, password);

        const currentError = useAuthStore.getState().error;
        if (!currentError) {
            navigate("/");
        }
    };

    const handleGoogleSignIn = async () => {
        await signInWithGoogle();
        const currentError = useAuthStore.getState().error;
        if (!currentError) {
            navigate("/");
        }
    };

    const handleSignOut = async () => {
        await logOut();
        navigate("/");
    };

    if (!session) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="flex flex-col items-center w-full max-w-md bg-white border-2 rounded-lg p-6 shadow-md">
                    <p className="text-4xl font-bold mb-6 mt-2 text-center">Se connecter</p>

                    {error && <p className="text-red-500 mb-2 text-center">{error}</p>}

                    <form className="flex flex-col items-center" onSubmit={handleSignIn}>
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

                    <ButtonEvent textButton="Connexion via Google" onClickEvent={handleGoogleSignIn} />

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
                <p className="text-2xl font-bold mb-4">Il faut gérer l'affichage dans le dashboard quand l'utlisateur est connecté </p>
                <p className="text-2xl font-bold mb-4">Il faut Remplacer le bouton "se connectr" par "se déconnecter" </p>
                <p className="text-2xl font-bold mb-4">Il suffira juste d'utiliser la méthode logOut du AutContext, bisous</p>
                <ButtonEvent textButton="Se déconnecter" onClickEvent={handleSignOut} />
            </div>
        );
    }
}

export default SignInPage;
