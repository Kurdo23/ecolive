export default function CarbonSummary() {
    const total = 5.8;
    const categories = [
        { name: "Transport", value: 2.1 },
        { name: "Chauffage", value: 1.7 },
        { name: "Alimentation", value: 1.2 },
        { name: "Autres", value: 0.8 },
    ];

    return (
        <div className="flex flex-col gap-4">
            <div className="text-3xl font-bold text-green-700">{total} tCO₂/an</div>
            <div className="text-gray-600">Empreinte carbone totale</div>

            <ul className="mt-4 space-y-2">
                {categories.map((cat) => (
                    <li
                        key={cat.name}
                        className="flex justify-between border-b pb-1 text-sm"
                    >
                        <span>{cat.name}</span>
                        <span className="font-semibold">{cat.value} tCO₂</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}