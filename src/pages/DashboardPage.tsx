import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import CarbonSummary from "../components/Dashboard/CarbonSummary.tsx";
import CategoryChart from "../components/Dashboard/CategoryChart.tsx";
import EvolutionChart from "../components/Dashboard/EvolutionChart.tsx";
import ReductionTips from "../components/Dashboard/ReductionTips.tsx";
import { motion } from "framer-motion";
import {useAuthStore} from "@/store/useAuthContextStore.ts";

export default function DashboardPage() {
    const session = useAuthStore((state) => state.session);

    // Si pas de session => pas d'utilisateur
    const userId = session?.user?.id;

    // Tu peux gérer le cas où l’utilisateur n’est pas encore chargé
    if (!userId) {
        return <p className="text-center p-10">Chargement de votre session...</p>;
    }

    return (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">

            <Card className="col-span-1 lg:col-span-2 shadow-md rounded-2xl">
                <CardHeader>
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
                    <CategoryChart userId={userId} includeSimulation={false}/>
                </CardContent>
            </Card>

            <Card className="shadow-md rounded-2xl">
                <CardHeader>
                    <CardTitle>Évolution de mon empreinte</CardTitle>
                </CardHeader>
                <CardContent>
                    <EvolutionChart userId={userId} includeSimulation={false}/>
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
