export default function TypeToggle({
                                       type,
                                       setType,
                                   }: {
    type: "co2" | "effort";
    setType: (t: "co2" | "effort") => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <button
                onClick={() => setType("co2")}
                className={`px-3 py-1 rounded-md text-sm transition border ${
                    type === "co2"
                        ? "bg-green-500 text-white border-green-500 shadow"
                        : "bg-transparent text-gray-600 border-gray-200 hover:bg-green-50"
                }`}
            >
                CO₂
            </button>
            <button
                onClick={() => setType("effort")}
                className={`px-3 py-1 rounded-md text-sm transition border ${
                    type === "effort"
                        ? "bg-green-500 text-white border-green-500 shadow"
                        : "bg-transparent text-gray-600 border-gray-200 hover:bg-green-50"
                }`}
            >
                Effort
            </button>
        </div>
    );
}
