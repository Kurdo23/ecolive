/**
 * Page d'introduction au questionnaire d'empreinte carbone.
 *
 * Cette page sert de préambule avant que l'utilisateur ne commence le questionnaire.
 * Elle explique l'objectif du questionnaire et fournit un bouton pour démarrer le processus.
 *
 * Fonctionnalités principales :
 * - Bloque le scroll de la page pendant l'affichage pour un effet modal immersif.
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

import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function QuestionaryIntroPage() {
    useEffect(() => {
        // Bloque le scroll du body pendant l'affichage de la page
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, []);

    return (
        <div
            className="flex justify-center items-center overflow-hidden"
            style={{
                minHeight: "calc(100vh - 64px)",
                width: "100%",
            }}
        >
            <Card className="max-w-md w-full text-center shadow-lg p-6">
                <CardHeader>
                    <CardTitle className="text-xl font-bold">
                        Bienvenue dans votre questionnaire
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="mb-4 text-gray-700 text-sm">
                        Ce questionnaire nous permettra de mieux comprendre vos habitudes et
                        de vous proposer des recommandations personnalisées pour réduire votre
                        empreinte carbone.
                    </p>
                    <Link
                        to="/questionary"
                        className="inline-block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                    >
                        Commencer
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
