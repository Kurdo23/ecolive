
"use client";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function QuestionaryIntroPage() {
    useEffect(() => {
        // Bloque le scroll uniquement sur cette page
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = "auto";
        };
    }, []);

    return (
        <div
            className="flex justify-center items-center overflow-hidden"
            style={{
                minHeight: "calc(100vh - 64px)", // Ajuste pour la navbar
                width: "100%"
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
