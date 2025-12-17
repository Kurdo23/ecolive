/**
 * Composant de bascule entre deux types : "CO₂" et "Effort".
 *
 * Affiche deux boutons permettant à l'utilisateur de choisir entre afficher les données
 * relatives à l'empreinte carbone (CO₂) ou à l'effort. Le bouton actif est mis en évidence.
 *
 * @param type - Type actuellement sélectionné ("co2" ou "effort")
 * @param setType - Fonction appelée pour changer le type sélectionné
 *
 * @example
 * ```tsx
 * const [type, setType] = useState<"co2" | "effort">("co2");
 *
 * <TypeToggle type={type} setType={setType} />
 * ```
 */
export default function TypeToggle({
                                       type,
                                       setType,
                                   }: {
    type: "co2" | "effort";
    setType: (t: "co2" | "effort") => void;
}) {
    return (
        <div className="flex items-center gap-2 bg-white rounded-xl p-1 shadow-sm border-2 border-gray-200">
            <button
                onClick={() => setType("co2")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    type === "co2"
                        ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md transform scale-105"
                        : "text-gray-600 hover:bg-gray-50"
                }`}
            >
                CO₂
            </button>
            <button
                onClick={() => setType("effort")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    type === "effort"
                        ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md transform scale-105"
                        : "text-gray-600 hover:bg-gray-50"
                }`}
            >
                Effort
            </button>
        </div>
    );
}
