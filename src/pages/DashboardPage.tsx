/**
 * Page principale du tableau de bord de l'utilisateur.
 *
 * Cette page affiche un aperçu complet de l'empreinte carbone de l'utilisateur connecté,
 * en incluant :
 * - Le résumé global de l'empreinte carbone via le composant `CarbonSummary`.
 * - La répartition par catégorie via `CategoryChart`.
 * - L'évolution dans le temps via `EvolutionChart`.
 * - Des conseils personnalisés pour réduire son empreinte via `ReductionTips`.
 *
 * Avant d'afficher ces informations, la page vérifie si l'utilisateur a rempli son questionnaire
 * d'empreinte carbone. Si ce n'est pas le cas, elle propose un bouton pour démarrer le questionnaire
 * ou, si l'utilisateur a déjà rempli un questionnaire, un bouton pour en commencer un nouveau.
 *
 * Elle utilise :
 * - `useUserId` pour récupérer l'ID de l'utilisateur connecté.
 * - `useQuestionaryStore` pour vérifier l'existence et l'état du questionnaire.
 * - `useNavigate` de `react-router-dom` pour rediriger vers le questionnaire si nécessaire.
 *
 * La page gère également les états de chargement et d'absence de données.
 *
 * @returns Le JSX représentant le tableau de bord ou l'invite à remplir le questionnaire.
 *
 * @example
 * ```tsx
 * <DashboardPage />
 * ```
 */

"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import CarbonSummary from "../components/Dashboard/CarbonSummary.tsx";
import CategoryChart from "../components/Dashboard/CategoryChart.tsx";
import EvolutionChart from "../components/Dashboard/EvolutionChart.tsx";
import ReductionTips from "../components/Dashboard/ReductionTips.tsx";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useQuestionaryStore } from "@/store/useQuestionaryStore.ts";
import { useNavigate } from "react-router-dom";
import { useUserId } from "@/hooks/useAuth.ts";
import { Leaf, TrendingDown, Target, ClipboardList } from "lucide-react";

export default function DashboardPage() {
    const userId = useUserId();

    const { hasQuestionary, loading, checkQuestionary, success } = useQuestionaryStore();
    const navigate = useNavigate();

    const [dashboardKey, setDashboardKey] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        if (userId) {
            checkQuestionary(userId);
        }
    }, [userId, checkQuestionary]);

    useEffect(() => {
        if (userId) {
            checkQuestionary(userId);
            setDashboardKey(prev => prev + 1);
        }
    }, [userId]);

    useEffect(() => {
        if (success && userId) {
            checkQuestionary(userId);
            setDashboardKey(prev => prev + 1);
        }
    }, [success, userId, checkQuestionary]);

    useEffect(() => {
        // Détecter si on est sur mobile
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        // Bloque le scroll du body sur desktop uniquement si pas de questionnaire
        if (!isMobile && hasQuestionary === false) {
            document.body.style.overflow = "hidden";
        }

        return () => {
            if (hasQuestionary === false) {
                document.body.style.overflow = "auto";
            }
            window.removeEventListener('resize', checkMobile);
        };
    }, [isMobile, hasQuestionary]);

    if (!userId) {
        return <p className="text-center p-10">Chargement de votre session...</p>;
    }

    if (loading || hasQuestionary === null) {
        return (
            <div className="flex flex-col items-center justify-center h-64">
                <p className="text-gray-600">Chargement de vos données...</p>
            </div>
        );
    }

    if (hasQuestionary === false) {
        return (
            <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
                <Card className="max-w-2xl w-full text-center shadow-2xl border-0">
                    <CardHeader className="space-y-4 pb-4">
                        <div className="flex justify-center">
                            <div className="relative">
                                <div className="absolute inset-0 bg-green-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                                <div className="relative bg-gradient-to-br from-green-400 to-emerald-500 p-4 rounded-full">
                                    <ClipboardList className="w-12 h-12 text-white" />
                                </div>
                            </div>
                        </div>
                        <CardTitle className="text-3xl font-bold text-gray-800">
                            Bienvenue sur votre tableau de bord !
                        </CardTitle>
                        <p className="text-gray-600 text-base">
                            Commencez votre parcours écologique
                        </p>
                    </CardHeader>

                    <CardContent className="space-y-6 px-8 pb-8">
                        <p className="text-gray-700 text-base leading-relaxed">
                            Pour accéder à votre tableau de bord et découvrir votre empreinte carbone,
                            vous devez d'abord remplir votre questionnaire personnalisé.
                        </p>

                        {/* Trois points clés */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
                            <div className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-xl">
                                <Target className="w-8 h-8 text-green-600" />
                                <h3 className="font-semibold text-sm text-gray-800">Analyse détaillée</h3>
                                <p className="text-xs text-gray-600 text-center">Comprenez votre impact environnemental</p>
                            </div>

                            <div className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-xl">
                                <TrendingDown className="w-8 h-8 text-blue-600" />
                                <h3 className="font-semibold text-sm text-gray-800">Suivi progressif</h3>
                                <p className="text-xs text-gray-600 text-center">Visualisez votre évolution</p>
                            </div>

                            <div className="flex flex-col items-center gap-2 p-4 bg-emerald-50 rounded-xl">
                                <Leaf className="w-8 h-8 text-emerald-600" />
                                <h3 className="font-semibold text-sm text-gray-800">Conseils pratiques</h3>
                                <p className="text-xs text-gray-600 text-center">Des recommandations personnalisées</p>
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                onClick={() => navigate("/questionary")}
                                className="inline-block px-8 py-4 rounded-xl font-semibold text-lg shadow-lg transition-all duration-200 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 hover:shadow-xl hover:from-green-600 hover:to-green-700 transform hover:scale-105"
                            >
                                Commencer le questionnaire
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 pt-2">
                            ⏱️ Durée estimée : 5-10 minutes
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div key={dashboardKey} className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="col-span-1 lg:col-span-2 shadow-md rounded-2xl">
                <CardHeader className="flex flex-col items-center gap-3">
                    <CardTitle className="text-xl font-semibold flex items-center gap-3 justify-center text-center">
                        <motion.div
                            className="w-8 h-8"
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                        >
                            <img
                                src="https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"
                                alt="Terre"
                                className="w-8 h-8 rounded-full shadow-md"
                            />
                        </motion.div>
                        Mon empreinte carbone
                    </CardTitle>
                    {/* Bouton stylisé comme dans RankingPage */}
                    <button
                        onClick={() => navigate("/questionary")}
                        className="px-6 py-3 rounded-xl font-medium shadow-md transition-all duration-200 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 hover:shadow-lg transform hover:scale-105"
                    >
                        Commencer un nouveau questionnaire
                    </button>
                </CardHeader>
                <CardContent>
                    <CarbonSummary userId={userId} includeSimulation={false} />
                </CardContent>
            </Card>

            <Card className="shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle>Répartition par catégorie</CardTitle>
                </CardHeader>
                <CardContent>
                    <CategoryChart userId={userId} includeSimulation={false} />
                </CardContent>
            </Card>

            <Card className="shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle>Évolution de mon empreinte</CardTitle>
                </CardHeader>
                <CardContent>
                    <EvolutionChart userId={userId} includeSimulation={false} />
                </CardContent>
            </Card>

            <Card className="col-span-1 lg:col-span-2 shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle>💡 Conseils personnalisés</CardTitle>
                </CardHeader>
                <CardContent>
                    <ReductionTips />
                </CardContent>
            </Card>
        </div>
    );
}