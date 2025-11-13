export default function SearchBar({
                                      value,
                                      onChange,
                                      placeholder = "Rechercher",
                                  }: {
    value: string;
    onChange: (v: string) => void;
    placeholder?: string;
}) {
    return (
        <div className="flex items-center border border-gray-200 rounded-md px-3 py-2 w-full md:w-80 bg-white">
            <svg className="w-4 h-4 text-gray-400 mr-3" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                      strokeLinejoin="round"/>
                <circle cx="11" cy="11" r="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                        strokeLinejoin="round"/>
            </svg>
            <input
                className="outline-none w-full text-sm text-gray-700 bg-transparent"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}
