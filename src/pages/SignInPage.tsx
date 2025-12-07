import {useState} from "react";
import {useNavigate, NavLink} from "react-router-dom";
import {LogIn} from "lucide-react";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import {useAuthStore} from "@/store/useAuthContextStore.ts";
import {useUserStore} from "@/store/useUserRepoStore.ts";
import {toast} from "sonner";

function SignInPage() {
    const signIn = useAuthStore((state) => state.signIn);
    const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
    const fetchUser = useUserStore((state) => state.fetchUser);
    const accountCompletedSetter = useUserStore((state) => state.setAccountCompleted)

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    /**
     * Gère la connexion à un compte via l'email et le mot de passe
     *
     * @param e l'évènement du formulaire (pour éviter le refresh en cas d'erreur)
     */
    const handleLoginOrSignupForm = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault(); // Empêche le refresh du form
        // Connexion
        await signIn(email, password);

        // Récupère l'état actuel du store
        const { session, error, emailConfirmed } = useAuthStore.getState();

        // Cas 1 : email non confirmé
        if (!emailConfirmed) {
            toast.error("Veuillez valider votre compte via le lien envoyé par email avant de vous connecter.");
            return;
        }

        // Cas 2 : mauvaise combinaison email / mot de passe ou autre erreur côté auth
        if (error) {
            toast.error("Erreur lors de la connexion. Vérifiez vos identifiants.");
            return;
        }

        // Cas 3 : session non existante (devrait normalement être couvert par les deux précédents)
        if (!session || !session.user) {
            toast.error("Erreur lors de la connexion.");
            return;
        }

        // Cas 4 : session valide, récupère le profil utilisateur
        await fetchUser(session.user.id, session.access_token!);
        const userError = useUserStore.getState().error;

        if (userError) {
            navigate("/setUpProfil");
            return;
        }

        // Pas d'erreur -> redirection home
        accountCompletedSetter(true)
        navigate("/");
    };



    /**
     * Gère une connexion via Google
     */
    const handleGoogleSignIn = async () => {
        await signInWithGoogle();
        const currentError = useAuthStore.getState().error;
        if (!currentError) {
            navigate("/");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div
                className="flex flex-col items-center w-full max-w-lg bg-white border border-gray-200 shadow-xl rounded-2xl p-10">

                <p className="text-3xl font-extrabold text-gray-800 text-center mb-10">
                    Se connecter 🔐
                </p>

                <form className="flex flex-col items-center gap-6 w-full" onSubmit={handleLoginOrSignupForm}>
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

                    <ButtonEvent textButton="Se connecter" typeButton="submit"/>
                </form>

                <div className="w-full flex items-center gap-4 my-6">
                    <div className="h-px flex-1 bg-gray-300"/>
                    <span className="text-gray-500 text-sm font-semibold">OU</span>
                    <div className="h-px flex-1 bg-gray-300"/>
                </div>

                <div className="w-full flex justify-center mb-2">
                    <ButtonEvent
                        textButton="Connexion via Google"
                        onClickEvent={handleGoogleSignIn}
                    />
                </div>

                <p className="flex items-center justify-center gap-1 font-medium text-gray-600 text-sm mt-4">
                    Vous n'avez pas de compte ?
                    <NavLink
                        to="/signup"
                        className="flex items-center gap-1 text-pink-600 font-semibold hover:text-pink-700 transition-colors ml-1"
                    >
                        <LogIn className="w-5 h-5"/>
                        Créer un compte
                    </NavLink>
                </p>
            </div>
        </div>
    );
}


export default SignInPage;
