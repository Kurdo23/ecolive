import { useState, useEffect } from "react";
import { CategoryService } from "@/domain/CategoryService";
import type { CategoryData } from "@/domain/CategoryData";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    type PieLabelRenderProps,
} from "recharts";

const COLORS = ["#2E8B57", "#3CB371", "#66CDAA", "#8FBC8F", "#A9DFBF", "#82E0AA"];

export default function CategoryChart() {
    const [data, setData] = useState<CategoryData[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [isSmallScreen, setIsSmallScreen] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const results = await CategoryService.getCategoryData(1);
                setData(results);
            } catch (err: unknown) {
                console.error("❌ Erreur:", err);
                if (err instanceof Error) setErrorMsg(err.message);
                else if (typeof err === "string") setErrorMsg(err);
                else setErrorMsg(JSON.stringify(err));
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // détecter petit écran pour ajuster l'affichage (labels / radius)
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 640px)");
        const handler = () => setIsSmallScreen(mq.matches);
        handler();
        if (mq.addEventListener) mq.addEventListener("change", handler);
        else mq.addListener(handler);
        return () => {
            if (mq.removeEventListener) mq.removeEventListener("change", handler);
            else mq.removeListener(handler);
        };
    }, []);

    if (loading) return <div>Chargement du graphique...</div>;
    if (errorMsg) return <div className="text-red-500">Erreur : {errorMsg}</div>;
    if (data.length === 0) return <div>Aucune donnée à afficher.</div>;

    const chartData = data.map((d) => ({ name: d.name, value: d.value }));

    // radius adaptatif
    const outerRadius = isSmallScreen ? 48 : 70;

    const renderLabelFull = (props: PieLabelRenderProps) => {
        const { name, percent } = props as unknown as { name?: string; percent?: number };
        const pct = typeof percent === "number" ? Math.round(percent * 100) : 0;
        return `${name ?? ""} ${pct}%`;
    };

    const renderLabelSmall = (props: PieLabelRenderProps) => {
        const { percent } = props as unknown as { percent?: number };
        const pct = typeof percent === "number" ? Math.round(percent * 100) : 0;
        return `${pct}%`;
    };

    return (
        // hauteurs responsive : plus petite sur mobile pour éviter de pousser le texte hors-écran
        <div className="w-full h-64 sm:h-56 md:h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={outerRadius}
                        fill="#8884d8"
                        dataKey="value"
                        // désactiver le label sur petits écrans pour éviter chevauchement
                        label={isSmallScreen ? renderLabelSmall : renderLabelFull}
                    >
                        {chartData.map((_, index) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}
