import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, type PieLabelRenderProps } from "recharts";

const data = [
    { name: "Transport", value: 2.1 },
    { name: "Chauffage", value: 1.7 },
    { name: "Alimentation", value: 1.2 },
    { name: "Autres", value: 0.8 },
];

const COLORS = ["#2E8B57", "#3CB371", "#66CDAA", "#8FBC8F"];

export default function CategoryChart() {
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
                            const pct = typeof percent === "number" ? percent : 0;
                            return `${name} ${(pct * 100).toFixed(0)}%`;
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
