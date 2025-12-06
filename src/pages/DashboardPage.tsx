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
 * - `useAuthStore` pour récupérer la session et l'ID utilisateur.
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
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useQuestionaryStore } from "@/store/useQuestionaryStore.ts";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const { hasQuestionary, loading, checkQuestionary, success } = useQuestionaryStore();
    const navigate = useNavigate();

    const [dashboardKey, setDashboardKey] = useState(0);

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
            <div className="flex flex-col items-center justify-center text-center p-10 space-y-4">
                <h2 className="text-2xl font-semibold">Bienvenue !</h2>
                <p className="text-gray-700 max-w-lg">
                    Pour accéder à votre tableau de bord, vous devez d'abord remplir votre
                    questionnaire d'empreinte carbone.
                </p>
                <button
                    onClick={() => navigate("/questionary-intro")}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition"
                >
                    Commencer le questionnaire
                </button>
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
                    {/* Nouveau bouton pour démarrer un nouveau questionnaire */}
                    <button
                        onClick={() => navigate("/questionary")}
                        className="px-4 py-2 bg-green-500 text-white rounded-md shadow hover:bg-green-600 transition"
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