"use client";

import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function QuestionnaireIntroPage() {
    return (
        <div className="relative min-h-[calc(100vh-64px)] flex items-center justify-center overflow-hidden">
            {/* Fond dégradé */}
            <div className="fixed inset-0 z-0 bg-gradient-to-b from-pink-400 via-purple-400 to-green-400"></div>

            {/* Contenu principal */}
            <Card className="relative z-10 max-w-xl w-full text-center bg-white/80 backdrop-blur-md rounded-xl shadow-lg p-6">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold mb-4 text-gray-800">
                        Bienvenue dans votre questionnaire
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-lg text-gray-700 mb-8">
                        Ce questionnaire nous permettra de mieux comprendre vos habitudes et
                        de vous proposer des recommandations personnalisées pour réduire
                        votre empreinte carbone.
                    </p>
                    <Link
                        to="/questionnaire"
                        className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-lg text-xl transition-all inline-block"
                    >
                        Commencer le questionnaire
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}