export default function CommunitySelector({
                                              communities,
                                              value,
                                              onChange,
                                          }: {
    communities: { id: string; name: string }[];
    value: string | null;
    onChange: (id: string | null) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Communauté :</label>
            <select
                value={value ?? ""}
                onChange={(e) => onChange(e.target.value || null)}
                className="border border-gray-200 rounded-md px-2 py-1 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-300"
            >
                <option value="">Toutes les communautés</option>
                {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                        {c.name}
                    </option>
                ))}
            </select>
        </div>
    );
}
