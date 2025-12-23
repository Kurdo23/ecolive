import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogIn, Mail } from "lucide-react";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent.tsx";
import InputSignInUp from "@/components/ui/ui_loginAndRegister/InputSignInUp.tsx";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { analyzeUserContent } from "@/api/contentAnalysis.ts";
import { toast } from "sonner";
import AuthBackground from "@/components/auth/AuthBackground";

function SignUpPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConf, setPasswordConf] = useState("");
    const [prenom, setPrenom] = useState("");
    const [nom, setNom] = useState("");
    const [pseudo, setPseudo] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});

    const signUp = useAuthStore((state) => state.signUp);
    const navigate = useNavigate();

    /**
     * Valide tous les champs du formulaire
     */
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        // Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            newErrors.email = "L'email est requis";
        } else if (!emailRegex.test(email)) {
            newErrors.email = "Email invalide";
        }

        // Password
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
        if (!password) {
            newErrors.password = "Le mot de passe est requis";
        } else if (!passwordRegex.test(password)) {
            newErrors.password = "Min 6 caractères, 1 majuscule, 1 minuscule, 1 chiffre";
        }

        // Password confirmation
        if (!passwordConf) {
            newErrors.passwordConf = "Veuillez confirmer le mot de passe";
        } else if (password !== passwordConf) {
            newErrors.passwordConf = "Les mots de passe ne correspondent pas";
        }

        // Prénom
        if (!prenom.trim()) {
            newErrors.prenom = "Le prénom est requis";
        } else if (prenom.trim().length < 2) {
            newErrors.prenom = "Le prénom doit contenir au moins 2 caractères";
        }

        // Nom
        if (!nom.trim()) {
            newErrors.nom = "Le nom est requis";
        } else if (nom.trim().length < 2) {
            newErrors.nom = "Le nom doit contenir au moins 2 caractères";
        }

        // Pseudo
        if (!pseudo.trim()) {
            newErrors.pseudo = "Le pseudo est requis";
        } else if (pseudo.trim().length < 3) {
            newErrors.pseudo = "Le pseudo doit contenir au moins 3 caractères";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
     * Gère l'inscription d'un utilisateur
     */
    const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error("Veuillez corriger les erreurs dans le formulaire");
            return;
        }

        setIsLoading(true);

        try {
            // Créer le compte dans Supabase Auth avec les métadonnées utilisateur
            const userId = await signUp(email, password, {
                name: prenom,
                lastname: nom,
                username: pseudo
            });

            const storeError = useAuthStore.getState().error;
            if (storeError) {
                // Gérer les erreurs spécifiques
                if (storeError.toLowerCase().includes("already registered") ||
                    storeError.toLowerCase().includes("user_already_exists")) {
                    toast.error("Cet email est déjà utilisé. Vous avez déjà un compte ?", {
                        description: "Essayez de vous connecter ou utilisez un autre email.",
                        duration: 5000
                    });
                } else if (storeError.toLowerCase().includes("password")) {
                    toast.error("Le mot de passe ne respecte pas les critères de sécurité");
                } else if (storeError.toLowerCase().includes("email")) {
                    toast.error("L'adresse email est invalide");
                } else {
                    toast.error("Erreur lors de la création du compte", {
                        description: storeError,
                        duration: 5000
                    });
                }
                setIsLoading(false);
                return;
            }

            // 🆕 Déclencher l'analyse automatique du contenu utilisateur
            if (userId) {
                analyzeUserContent({
                    userId: userId,
                    name: prenom,
                    lastname: nom,
                    username: pseudo
                }).catch(error => {
                    // Log silencieux : ne pas bloquer le flux d'inscription
                    console.error('Erreur analyse contenu (non-bloquante):', error);
                });
            }

            // Afficher l'écran de confirmation
            setShowConfirmation(true);
            toast.success("Compte créé avec succès !", {
                description: "Vérifiez votre boîte mail pour confirmer votre compte."
            });

        } catch (error) {
            toast.error("Une erreur inattendue est survenue");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    // Écran de confirmation après inscription
    if (showConfirmation) {
        return (
            <>
                <AuthBackground />
                <div className="flex items-center justify-center min-h-screen p-4 relative z-10">
                    <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-8">
                        <div className="flex flex-col items-center text-center">
                            <div className="bg-blue-100 p-4 rounded-full mb-6">
                                <Mail className="w-12 h-12 text-blue-600" />
                            </div>

                            <h2 className="text-2xl font-bold text-gray-800 mb-4">
                                Vérifiez votre email
                            </h2>

                            <p className="text-gray-600 mb-6">
                                Un email de confirmation a été envoyé à <span className="font-semibold text-gray-800">{email}</span>.
                                Cliquez sur le lien dans l'email pour activer votre compte.
                            </p>

                            <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                                <p className="text-sm text-blue-800">
                                    <strong>Astuce :</strong> Vérifiez aussi vos spams si vous ne voyez pas l'email.
                                </p>
                            </div>

                            <ButtonEvent
                                textButton="Retour à la connexion"
                                onClickEvent={() => navigate("/signin")}
                                fullWidth
                                variant="outline"
                            />
                        </div>
                    </div>
                </div>
            </>
        );
    }

    // Formulaire d'inscription
    return (
        <>
            <AuthBackground />
            <div className="flex items-center justify-center min-h-screen p-4 relative z-10">
                <div className="w-full max-w-2xl bg-white/80 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-8">
                    <h1 className="text-3xl font-extrabold text-gray-800 text-center mb-2">
                        Créer un compte
                    </h1>
                    <p className="text-gray-600 text-center mb-8">
                        Rejoignez-nous et commencez votre aventure écologique
                    </p>

                    <form className="flex flex-col gap-5" onSubmit={handleSignUp}>
                        {/* Section Informations personnelles */}
                        <div className="bg-gray-50 rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">Informations personnelles</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InputSignInUp
                                    typeInput="text"
                                    placeholderInput="Jean"
                                    label="Prénom"
                                    id="prenom"
                                    name="prenom"
                                    value={prenom}
                                    onChange={(e) => setPrenom(e.target.value)}
                                    error={errors.prenom}
                                    required
                                />

                                <InputSignInUp
                                    typeInput="text"
                                    placeholderInput="Dupont"
                                    label="Nom"
                                    id="nom"
                                    name="nom"
                                    value={nom}
                                    onChange={(e) => setNom(e.target.value)}
                                    error={errors.nom}
                                    required
                                />
                            </div>

                            <div className="mt-4">
                                <InputSignInUp
                                    typeInput="text"
                                    placeholderInput="jean_eco"
                                    label="Pseudo"
                                    id="pseudo"
                                    name="pseudo"
                                    value={pseudo}
                                    onChange={(e) => setPseudo(e.target.value)}
                                    error={errors.pseudo}
                                    required
                                />
                            </div>
                        </div>

                        {/* Section Compte */}
                        <div className="bg-gray-50 rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-gray-700 mb-4">Informations de connexion</h3>
                            <div className="flex flex-col gap-4">
                                <InputSignInUp
                                    typeInput="email"
                                    placeholderInput="jean.dupont@example.com"
                                    label="Email"
                                    id="email"
                                    name="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    error={errors.email}
                                    required
                                />

                                <InputSignInUp
                                    typeInput="password"
                                    placeholderInput="••••••••"
                                    label="Mot de passe"
                                    id="password"
                                    name="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    error={errors.password}
                                    required
                                />

                                <InputSignInUp
                                    typeInput="password"
                                    placeholderInput="••••••••"
                                    label="Confirmer le mot de passe"
                                    id="passwordConf"
                                    name="passwordConf"
                                    value={passwordConf}
                                    onChange={(e) => setPasswordConf(e.target.value)}
                                    error={errors.passwordConf}
                                    required
                                />
                            </div>
                        </div>

                        <div className="mt-4">
                            <ButtonEvent
                                textButton={isLoading ? "Création en cours..." : "Créer mon compte"}
                                typeButton="submit"
                                fullWidth
                                disabled={isLoading}
                            />
                        </div>
                    </form>

                    <p className="flex items-center justify-center gap-1 font-medium text-gray-600 text-sm mt-6">
                        Déjà un compte ?
                        <NavLink
                            to="/signin"
                            className="flex items-center gap-1 text-[#112A46] font-semibold hover:text-blue-700 transition-colors ml-1"
                        >
                            <LogIn className="w-5 h-5" />
                            Se connecter
                        </NavLink>
                    </p>
                </div>
            </div>
        </>
    );
}

export default SignUpPage;