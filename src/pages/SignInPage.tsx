import { useState, useEffect } from "react";
import { useNavigate, NavLink, useSearchParams } from "react-router-dom";
import { LogIn, CheckCircle } from "lucide-react";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { toast } from "sonner";
import AuthBackground from "@/components/auth/AuthBackground";

function SignInPage() {
    const signIn = useAuthStore((state) => state.signIn);
    const signInWithGoogle = useAuthStore((state) => state.signInWithGoogle);
    const fetchUser = useUserStore((state) => state.fetchUser);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Afficher un message si l'utilisateur vient de confirmer son email
    useEffect(() => {
        if (searchParams.get("confirmed") === "true") {
            toast.success("Email confirmé avec succès ! Vous pouvez maintenant vous connecter.");
        }
    }, [searchParams]);

    /**
     * Valide le formulaire
     */
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!email.trim()) {
            newErrors.email = "L'email est requis";
        }

        if (!password.trim()) {
            newErrors.password = "Le mot de passe est requis";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Gère la connexion à un compte via l'email et le mot de passe
     */
    const handleLoginForm = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            // Connexion
            await signIn(email, password);

            // Vérifier s'il y a une erreur
            const { error } = useAuthStore.getState();

            if (error) {
                // Gérer les différentes erreurs
                if (error.toLowerCase().includes("email not confirmed")) {
                    toast.error("Email non confirmé", {
                        description: "Vérifiez votre boîte mail (et vos spams) pour confirmer votre compte.",
                        duration: 6000
                    });
                } else if (error.toLowerCase().includes("invalid") || error.toLowerCase().includes("credentials")) {
                    toast.error("Identifiants incorrects", {
                        description: "Vérifiez votre email et mot de passe.",
                        duration: 4000
                    });
                } else if (error.toLowerCase().includes("too many")) {
                    toast.error("Trop de tentatives", {
                        description: "Veuillez réessayer dans quelques minutes.",
                        duration: 5000
                    });
                } else {
                    toast.error("Erreur de connexion", {
                        description: error,
                        duration: 5000
                    });
                }
                setIsLoading(false);
                return;
            }

            // Récupérer le profil utilisateur
            const user = await fetchUser();

            if (!user) {
                // L'utilisateur n'a pas de profil, il doit le créer
                // Note: Normalement cela ne devrait plus arriver avec le nouveau flow
                toast.info("Veuillez compléter votre profil");
                navigate("/setUpProfil");
                return;
            }

            toast.success("Connexion réussie !");
            navigate("/");

        } catch (err) {
            console.error(err);
            toast.error("Une erreur inattendue est survenue");
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Gère une connexion via Google
     */
    const handleGoogleSignIn = async () => {
        await signInWithGoogle();
        const currentError = useAuthStore.getState().error;
        if (!currentError) {
            toast.success("Connexion via Google réussie !");
            navigate("/");
        } else {
            toast.error("Erreur lors de la connexion avec Google");
        }
    };

    return (
        <>
            <AuthBackground />
            <div className="flex flex-col items-center justify-center min-h-screen p-4 relative z-10">
            {searchParams.get("confirmed") === "true" && (
                <div className="w-full max-w-lg mb-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                    <p className="text-green-800 font-medium">
                        Votre email a été confirmé avec succès ! Vous pouvez maintenant vous connecter.
                    </p>
                </div>
            )}

            <div className="flex flex-col items-center w-full max-w-lg bg-white/80 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-10">
                <h1 className="text-3xl font-extrabold text-gray-800 text-center mb-2">
                    Se connecter
                </h1>
                <p className="text-gray-600 text-center mb-8">
                    Bienvenue ! Connectez-vous pour continuer
                </p>

                <form className="flex flex-col gap-5 w-full" onSubmit={handleLoginForm}>
                    <InputSignInUp
                        typeInput="email"
                        placeholderInput="jean.dupont@example.com"
                        label="Email"
                        name="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        error={errors.email}
                        required
                    />

                    <InputSignInUp
                        typeInput="password"
                        placeholderInput="••••••••"
                        label="Mot de passe"
                        name="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={errors.password}
                        required
                    />

                    <div className="mt-2">
                        <ButtonEvent
                            textButton={isLoading ? "Connexion en cours..." : "Se connecter"}
                            typeButton="submit"
                            fullWidth
                            disabled={isLoading}
                        />
                    </div>
                </form>

                <div className="w-full flex items-center gap-4 my-6">
                    <div className="h-px flex-1 bg-gray-300" />
                    <span className="text-gray-500 text-sm font-semibold">OU</span>
                    <div className="h-px flex-1 bg-gray-300" />
                </div>

                <div className="w-full">
                    <ButtonEvent
                        textButton="Connexion via Google"
                        onClickEvent={handleGoogleSignIn}
                        fullWidth
                        variant="outline"
                    />
                </div>

                <p className="flex items-center justify-center gap-1 font-medium text-gray-600 text-sm mt-6">
                    Vous n'avez pas de compte ?
                    <NavLink
                        to="/signup"
                        className="flex items-center gap-1 text-[#112A46] font-semibold hover:text-blue-700 transition-colors ml-1"
                    >
                        <LogIn className="w-5 h-5" />
                        Créer un compte
                    </NavLink>
                </p>
            </div>
        </div>
        </>
    );
}

export default SignInPage;
