/**
 * Page d'introduction au questionnaire d'empreinte carbone.
 *
 * Cette page sert de préambule avant que l'utilisateur ne commence le questionnaire.
 * Elle explique l'objectif du questionnaire et fournit un bouton pour démarrer le processus.
 *
 * Fonctionnalités principales :
 * - Page en plein écran sur desktop avec positionnement fixe (pas de scroll).
 * - Design responsive avec scroll activé sur mobile.
 * - Design moderne avec animations.
 * - Affiche un message de bienvenue et d'explication sur le questionnaire.
 * - Redirige l'utilisateur vers la page du questionnaire via un bouton "Commencer".
 *
 * Hooks utilisés :
 * - `useEffect` pour gérer le style de scroll de la page.
 *
 * Composants utilisés :
 * - `Card`, `CardHeader`, `CardTitle`, `CardContent` pour structurer le contenu de manière visuelle.
 * - `Link` de `react-router-dom` pour la navigation vers le questionnaire.
 *
 * @returns Le JSX de la page d'introduction du questionnaire.
 *
 * @example
 * ```tsx
 * // Utilisation de la page d'introduction
 * <QuestionaryIntroPage />
 * ```
 */

"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Leaf, TrendingDown, Target } from "lucide-react";

export default function QuestionaryIntroPage() {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        // Détecter si on est sur mobile
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        // Bloque le scroll du body sur desktop uniquement
        if (!isMobile) {
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.body.style.overflow = "auto";
            window.removeEventListener('resize', checkMobile);
        };
    }, [isMobile]);

    return (
        <div className={`${isMobile ? 'min-h-screen py-8' : 'fixed inset-0'} flex items-center justify-center p-4`}>
            <Card className="max-w-2xl w-full text-center shadow-2xl border-0">
                <CardHeader className="space-y-4 pb-4">
                    <div className="flex justify-center">
                        <div className="relative">
                            <div className="absolute inset-0 bg-green-400 rounded-full blur-xl opacity-30 animate-pulse"></div>
                            <div className="relative bg-gradient-to-br from-green-400 to-emerald-500 p-4 rounded-full">
                                <Leaf className="w-12 h-12 text-white" />
                            </div>
                        </div>
                    </div>
                    <CardTitle className="text-2xl md:text-3xl font-bold text-gray-800">
                        Bienvenue dans votre questionnaire
                    </CardTitle>
                    <p className="text-gray-600 text-sm md:text-base">
                        Ensemble, calculons votre empreinte carbone
                    </p>
                </CardHeader>

                <CardContent className="space-y-4 md:space-y-6 px-4 md:px-8 pb-6 md:pb-8">
                    <p className="text-gray-700 text-sm md:text-base leading-relaxed">
                        Ce questionnaire nous permettra de mieux comprendre vos habitudes et
                        de vous proposer des recommandations personnalisées pour réduire votre
                        empreinte carbone.
                    </p>

                    {/* Trois points clés */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4 py-2 md:py-4">
                        <div className="flex flex-col items-center gap-2 p-3 md:p-4 bg-green-50 rounded-xl">
                            <Target className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
                            <h3 className="font-semibold text-xs md:text-sm text-gray-800">Personnalisé</h3>
                            <p className="text-xs text-gray-600 text-center">Analyse adaptée à votre mode de vie</p>
                        </div>

                        <div className="flex flex-col items-center gap-2 p-3 md:p-4 bg-blue-50 rounded-xl">
                            <TrendingDown className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                            <h3 className="font-semibold text-xs md:text-sm text-gray-800">Actionnable</h3>
                            <p className="text-xs text-gray-600 text-center">Des conseils concrets et applicables</p>
                        </div>

                        <div className="flex flex-col items-center gap-2 p-3 md:p-4 bg-emerald-50 rounded-xl">
                            <Leaf className="w-6 h-6 md:w-8 md:h-8 text-emerald-600" />
                            <h3 className="font-semibold text-xs md:text-sm text-gray-800">Impact réel</h3>
                            <p className="text-xs text-gray-600 text-center">Mesurez votre progression</p>
                        </div>
                    </div>

                    <div className="pt-2 md:pt-4">
                        <Link
                            to="/questionary"
                            className="inline-block px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold text-base md:text-lg shadow-lg transition-all duration-200 bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-200 hover:shadow-xl hover:from-green-600 hover:to-green-700 transform hover:scale-105"
                        >
                            Commencer le questionnaire
                        </Link>
                    </div>

                    <p className="text-xs text-gray-500 pt-1 md:pt-2">
                        ⏱️ Durée estimée : 5-10 minutes
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}