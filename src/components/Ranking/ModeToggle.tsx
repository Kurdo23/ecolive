export default function ModeToggle({ mode, setMode }: { mode: "global" | "effort"; setMode: (m: "global" | "effort") => void }) {
    return (
        <div className="flex items-center gap-2">
            <button
                onClick={() => setMode("global")}
                className={`px-3 py-1 rounded ${mode === "global" ? "bg-blue-600 text-white" : "border"}`}
            >
                Global
            </button>
            <button
                onClick={() => setMode("effort")}
                className={`px-3 py-1 rounded ${mode === "effort" ? "bg-blue-600 text-white" : "border"}`}
            >
                Effort
            </button>
        </div>
    );
}