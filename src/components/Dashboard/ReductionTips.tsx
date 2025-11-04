import { Lightbulb } from "lucide-react";

const tips = [
    {
        category: "Transport",
        advice: "Privilégiez le covoiturage ou les transports en commun.",
    },
    {
        category: "Chauffage",
        advice: "Réduisez le chauffage d’un degré pour économiser jusqu’à 7% d’énergie.",
    },
    {
        category: "Alimentation",
        advice: "Réduisez la viande rouge et consommez local et de saison.",
    },
];

export default function ReductionTips() {
    return (
        <div className="grid md:grid-cols-3 gap-4">
            {tips.map((tip) => (
                <div
                    key={tip.category}
                    className="p-4 border rounded-2xl shadow-sm flex flex-col items-start gap-2"
                >
                    <div className="flex items-center gap-2 text-green-700 font-semibold">
                        <Lightbulb size={18} />
                        {tip.category}
                    </div>
                    <p className="text-sm text-gray-700">{tip.advice}</p>
                </div>
            ))}
        </div>
    );
}