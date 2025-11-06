"use client";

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

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const results = await CategoryService.getCategoryData(1);
                setData(results);
            } catch (err: unknown) {
                console.error("❌ Erreur:", err);

                // on gère toutes les formes possibles d'erreurs
                if (err instanceof Error) {
                    setErrorMsg(err.message);
                } else if (typeof err === "string") {
                    setErrorMsg(err);
                } else {
                    setErrorMsg(JSON.stringify(err));
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) return <div>Chargement du graphique...</div>;
    if (errorMsg) return <div className="text-red-500">Erreur : {errorMsg}</div>;
    if (data.length === 0) return <div>Aucune donnée à afficher.</div>;

    return (
        <div className="w-full h-64">
            <ResponsiveContainer>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={(props: PieLabelRenderProps) => {
                            const { name, percent } = props;
                            const pct = typeof percent === "number" ? percent * 100 : 0;
                            return `${name} ${pct.toFixed(0)}%`;
                        }}
                    >
                        {data.map((_, index) => (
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
