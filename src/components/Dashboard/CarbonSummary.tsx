"use client";
import { useEffect, useState } from "react";
import { CarbonService } from "@/domain/CarbonService";
import type {CategoryData} from "@/domain/CategoryData";

export default function CarbonSummary() {
    const [categories, setCategories] = useState<CategoryData[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const results = await CarbonService.getCarbonSummary(1);
                setCategories(results);
            } catch (err: any) {
                setErrorMsg(err.message ?? JSON.stringify(err));
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div>Chargement...</div>;
    if (errorMsg) return <div className="text-red-500">Erreur : {errorMsg}</div>;
    if (categories.length === 0) return <div>Aucune donnée disponible.</div>;

    const total = categories.reduce((sum, c) => sum + c.value, 0);

    return (
        <div>
            <div className="text-3xl font-bold text-green-700">{total.toFixed(2)} tCO₂/mois</div>
            <ul>
                {categories.map((c) => (
                    <li key={c.name}>
                        {c.name}: {c.value.toFixed(2)} tCO₂
                    </li>
                ))}
            </ul>
        </div>
    );
}
