"use client";

import { useEffect, useState } from "react";
import { useCategoryStore } from "@/store/useCategoryStore.tsx";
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

interface CategoryChartProps {
    userId: string;
    includeSimulation?: boolean; // ⬅️ nouveau boolean
}

export default function CategoryChart({ userId, includeSimulation = false }: CategoryChartProps) {
    const { data, loading, error, fetchCategoryData } = useCategoryStore();
    const [isSmallScreen, setIsSmallScreen] = useState(false);

    // Charger les données avec includeSimulation
    useEffect(() => {
        if (!userId) return;
        fetchCategoryData(userId, includeSimulation);
    }, [userId, includeSimulation, fetchCategoryData]);

    // Détection petit écran
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 640px)");
        const handler = () => setIsSmallScreen(mq.matches);
        handler();
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, []);

    if (!userId) return <div className="text-red-500">Utilisateur invalide.</div>;
    if (loading) return <div>Chargement du graphique...</div>;
    if (error) return <div className="text-red-500">Erreur : {error}</div>;
    if (data.length === 0) return <div>Aucune donnée à afficher.</div>;

    const chartData = data.map((d) => ({ name: d.name, value: d.value }));
    const outerRadius = isSmallScreen ? 48 : 70;

    const renderFullLabel = ({ name, percent }: PieLabelRenderProps) => {
        const pct = percent ? Math.round(percent * 100) : 0;
        return `${name} ${pct}%`;
    };

    const renderSmallLabel = ({ percent }: PieLabelRenderProps) => {
        const pct = percent ? Math.round(percent * 100) : 0;
        return `${pct}%`;
    };

    return (
        <div className="w-full h-64 sm:h-56 md:h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={outerRadius}
                        dataKey="value"
                        label={isSmallScreen ? renderSmallLabel : renderFullLabel}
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
