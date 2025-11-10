"use client";

import { useState, useEffect } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { EvolutionService, type EvolutionPoint } from "@/domain/EvolutionService";

export default function EvolutionChart() {
    const [data, setData] = useState<EvolutionPoint[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const results = await EvolutionService.getEvolutionData(1);
                setData(results);
            } catch (err: unknown) {
                console.error("❌ Erreur:", err);
                if (err instanceof Error) setErrorMsg(err.message);
                else setErrorMsg(JSON.stringify(err));
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div>Chargement du graphique...</div>;
    if (errorMsg) return <div className="text-red-500">Erreur : {errorMsg}</div>;
    if (data.length === 0) return <div>Aucune donnée disponible.</div>;

    return (
        <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line
                        type="monotone"
                        dataKey="empreinte"
                        stroke="#2E8B57"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
