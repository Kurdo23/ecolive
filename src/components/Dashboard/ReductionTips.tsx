import { Lightbulb, Loader2 } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useUserAdvicesStore } from "@/store/useUserAdvicesStore";
import { useAuthStore } from "@/store/useAuthContextStore";
import { Alert } from "@/components/ui/alert";

export default function ReductionTips() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const { advices, loading, error, fetchAdvices } = useUserAdvicesStore();

    useEffect(() => {
        if (userId) {
            fetchAdvices(userId);
        }
    }, [userId, fetchAdvices]);

    // Trier les conseils par difficulté (faible en premier) et prendre les 3 premiers
    const topThreeAdvices = useMemo(() => {
        return [...advices]
            .sort((a, b) => (a.difficulty ?? 999) - (b.difficulty ?? 999))
            .slice(0, 3);
    }, [advices]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="w-6 h-6 animate-spin text-green-600" />
                <span className="ml-2 text-gray-600">Chargement de vos conseils...</span>
            </div>
        );
    }

    if (error) {
        return (
            <Alert variant="destructive">
                Erreur lors du chargement des conseils : {error}
            </Alert>
        );
    }

    if (topThreeAdvices.length === 0) {
        return (
            <div className="text-center p-8 text-gray-500">
                <Lightbulb className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>Aucun conseil disponible pour le moment.</p>
                <p className="text-sm mt-1">Félicitation, vous avez appliqué tous les conseils disponibles</p>
            </div>
        );
    }

    return (
        <div className="grid md:grid-cols-3 gap-4">
            {topThreeAdvices.map((advice) => (
                <div
                    key={advice.id}
                    className="p-4 border rounded-2xl shadow-sm flex flex-col items-start gap-2 hover:shadow-md transition-shadow"
                >
                    <div className="flex items-center gap-2 text-green-700 font-semibold">
                        <Lightbulb size={18} />
                        {advice.question.category || "Général"}
                    </div>
                    <p className="text-sm text-gray-700">{advice.content}</p>
                    {advice.difficulty && (
                        <span className="text-xs text-gray-500 mt-auto">
                            Difficulté: {advice.difficulty === 1 ? "Facile" : advice.difficulty === 2 ? "Moyen" : "Difficile"}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
}