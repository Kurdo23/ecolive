import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const data = [
    { mois: "Jan", empreinte: 0.55 },
    { mois: "FÃ©v", empreinte: 0.49 },
    { mois: "Mar", empreinte: 0.47 },
    { mois: "Avr", empreinte: 0.52 },
    { mois: "Mai", empreinte: 0.46 },
    { mois: "Juin", empreinte: 0.44 },
];

export default function EvolutionChart() {
    return (
        <div className="w-full h-64">
            <ResponsiveContainer>
                <LineChart data={data}>
                    <XAxis dataKey="mois" />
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