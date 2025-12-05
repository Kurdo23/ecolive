/**
 * Composant de pagination pour naviguer entre les pages.
 *
 * Affiche des boutons "Précédent" et "Suivant" ainsi que la page courante
 * et le nombre total de pages. Les boutons sont désactivés automatiquement
 * lorsque l'utilisateur est sur la première ou la dernière page.
 *
 * @param page - La page actuelle (1-indexée)
 * @param setPage - Fonction pour mettre à jour la page courante
 * @param totalPages - Nombre total de pages disponibles
 *
 * @example
 * ```tsx
 * const [page, setPage] = useState(1);
 * <Pagination page={page} setPage={setPage} totalPages={10} />
 * ```
 */
export default function Pagination({
                                       page,
                                       setPage,
                                       totalPages,
                                   }: {
    page: number;
    setPage: (p: number) => void;
    totalPages: number;
}) {
    return (
        <div className="flex items-center gap-3">
            <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page <= 1}
                className={`px-3 py-1 rounded-md text-sm transition ${
                    page <= 1
                        ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                        : "bg-green-500 text-white border border-green-500 hover:bg-green-600"
                }`}
            >
                Précédent
            </button>

            <div className="text-sm text-gray-700">
                {page} / {totalPages}
            </div>

            <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className={`px-3 py-1 rounded-md text-sm transition ${
                    page >= totalPages
                        ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                        : "bg-green-500 text-white border border-green-500 hover:bg-green-600"
                }`}
            >
                Suivant
            </button>
        </div>
    );
}
