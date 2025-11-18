import { useEffect, useState } from "react";
import { QuestionService } from "@/domain/QuestionService.tsx";

type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
};

export default function QuestionGroupedList() {
    const [groupedQuestions, setGroupedQuestions] = useState<Record<string, Question[]>>({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchQuestions() {
            try {
                const data: Question[] = await QuestionService.getAllQuestions();
                const grouped = data.reduce((acc: Record<string, Question[]>, q) => {
                    const category = q.TypeQuestion?.name || "Autres";
                    if (!acc[category]) acc[category] = [];
                    acc[category].push(q);
                    return acc;
                }, {});
                setGroupedQuestions(grouped);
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
            <h2 className="text-xl font-bold mb-4">Questions par catégorie</h2>
            {Object.entries(groupedQuestions).map(([category, questions]) => (
                <div key={category} className="mb-6">
                    <h3 className="text-lg font-semibold mb-2">{category}</h3>
                    <ul className="space-y-1">
                        {questions.map((q) => (
                            <li key={q.idQuestion} className="border p-2 rounded">
                                {q.description}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}