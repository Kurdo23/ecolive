import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import AuthSessionManager from "@/api/AuthSessionManager";
import { analyzeUserContent } from "@/api/contentAnalysis";
import { UserApi } from "@/api/userService";
import ButtonEvent from "@/components/ui/ui_loginAndRegister/ButtonEvent";
import AuthBackground from "@/components/auth/AuthBackground";

function AuthCallbackPage() {
    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState("Confirmation de votre compte en cours...");

    const navigate = useNavigate();

    useEffect(() => {
        const handleEmailConfirmation = async () => {
            try {
                // Attendre un peu pour que Supabase traite le token et le trigger
                await new Promise(resolve => setTimeout(resolve, 2000));

                // Vérifier si la session est bien créée
                const session = AuthSessionManager.getSession();

                if (!session) {
                    setStatus("error");
                    setMessage("Impossible de confirmer votre compte. Le lien est peut-être expiré.");
                    return;
                }

                // Le profil est créé automatiquement par le trigger Supabase
                // Récupérer le profil utilisateur pour l'analyser
                try {
                    console.log('📥 Récupération du profil utilisateur...');
                    const userProfile = await UserApi.fetchUser();
                    console.log('👤 Profil récupéré:', userProfile);

                    if (userProfile && !userProfile.error) {
                        // Déclencher l'analyse du contenu du profil
                        console.log('🔍 Analyse du profil après confirmation email...', {
                            userId: userProfile.idUser,
                            name: userProfile.name,
                            lastname: userProfile.lastname,
                            username: userProfile.username
                        });

                        analyzeUserContent({
                            userId: userProfile.idUser,
                            name: userProfile.name,
                            lastname: userProfile.lastname,
                            username: userProfile.username
                        }).catch(error => console.error('❌ Erreur analyse contenu:', error));
                    } else {
                        console.warn('⚠️ Profil non récupéré ou erreur:', userProfile);
                    }
                } catch (error) {
                    console.error('❌ Erreur récupération profil:', error);
                }

                setStatus("success");
                setMessage("Compte confirmé avec succès ! Vous allez être redirigé...");
                toast.success("Bienvenue ! Votre compte a été créé.");

                // Rediriger vers la page de connexion après 2 secondes
                setTimeout(() => {
                    navigate("/signin?confirmed=true");
                }, 2000);

            } catch (error) {
                console.error("Error during email confirmation:", error);
                setStatus("error");
                setMessage("Une erreur inattendue est survenue.");
            }
        };

        handleEmailConfirmation();
    }, [navigate]);

    return (
        <>
            <AuthBackground />
            <div className="flex items-center justify-center min-h-screen p-4 relative z-10">
            <div className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-8">
                <div className="flex flex-col items-center text-center">
                    {status === "loading" && (
                        <>
                            <div className="bg-blue-100 p-4 rounded-full mb-6 animate-pulse">
                                <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-4">
                                Confirmation en cours...
                            </h2>
                            <p className="text-gray-600">{message}</p>
                        </>
                    )}

                    {status === "success" && (
                        <>
                            <div className="bg-green-100 p-4 rounded-full mb-6">
                                <CheckCircle className="w-12 h-12 text-green-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-green-700 mb-4">
                                Succès !
                            </h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <ButtonEvent
                                textButton="Aller à la connexion"
                                onClickEvent={() => navigate("/signin?confirmed=true")}
                                fullWidth
                            />
                        </>
                    )}

                    {status === "error" && (
                        <>
                            <div className="bg-red-100 p-4 rounded-full mb-6">
                                <XCircle className="w-12 h-12 text-red-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-red-700 mb-4">
                                Erreur
                            </h2>
                            <p className="text-gray-600 mb-6">{message}</p>
                            <div className="flex flex-col gap-3 w-full">
                                <ButtonEvent
                                    textButton="Retour à la connexion"
                                    onClickEvent={() => navigate("/signin")}
                                    fullWidth
                                />
                                <ButtonEvent
                                    textButton="Créer un nouveau compte"
                                    onClickEvent={() => navigate("/signup")}
                                    fullWidth
                                    variant="outline"
                                />
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
        </>
    );
}

export default AuthCallbackPage;
