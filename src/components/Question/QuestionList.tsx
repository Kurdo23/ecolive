import { useEffect, useState } from "react";
import { QuestionService } from "@/domain/QuestionService.tsx";

type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
};

export default function QuestionList() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchQuestions() {
            try {
                const data = await QuestionService.getAllQuestions();
                setQuestions(data || []);
            } catch (err) {
                setError("Erreur lors du chargement des questions");
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchQuestions();
    }, []);

    if (loading) return <p>Chargement des questions...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div>
            <h2 className="text-xl font-bold mb-4">Liste des questions</h2>
            <ul className="space-y-2">
                {questions.map((q) => (
                    <li key={q.idQuestion} className="border p-2 rounded">
                        <p className="font-semibold">{q.description}</p>
                        <small className="text-gray-500">
                            Type: {q.TypeQuestion?.name || "Inconnu"}
                        </small>
                    </li>
                ))}
            </ul>
        </div>
    );
}