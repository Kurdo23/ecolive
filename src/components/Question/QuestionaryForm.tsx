import { useEffect, useState } from "react";
import { QuestionService } from "@/domain/QuestionService";

type Choice = { idMultipleChoicesAnswer: number; name: string; value: number };
type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string };
    MultipleChoicesAnswer?: Choice[];
};

export default function QuestionaryForm() {
    const [questions, setQuestions] = useState<Question[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<Record<number, string | number>>({});

    useEffect(() => {
        async function fetchQuestions() {
            const data = await QuestionService.getAllQuestionsWithAnswers();
            setQuestions(data);
            const uniqueCategories = Array.from(
                new Set(data.map((q) => q.TypeQuestion?.name || "Autres"))
            );
            setCategories(uniqueCategories);
            setActiveCategory(uniqueCategories[0] || "");
        }
        fetchQuestions();
    }, []);

    const handleAnswerChange = (idQuestion: number, value: string | number) => {
        setAnswers((prev) => ({ ...prev, [idQuestion]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Réponses :", answers);
        // TODO: envoyer dans EncodedAnswer via Supabase
    };

    const filteredQuestions = questions.filter(
        (q) => (q.TypeQuestion?.name || "Autres") === activeCategory
    );

    return (
        <div>
            {/* Barre des catégories */}
            <div className="flex space-x-4 mb-6 border-b pb-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded ${
                            activeCategory === cat
                                ? "bg-green-600 text-white"
                                : "bg-gray-200 hover:bg-gray-300"
                        }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSubmit} className="space-y-6">
                {filteredQuestions.map((q) => (
                    <div key={q.idQuestion} className="border p-4 rounded bg-white">
                        <p className="font-semibold mb-2">{q.description}</p>
                        {q.MultipleChoicesAnswer && q.MultipleChoicesAnswer.length > 0 ? (
                            <div className="space-y-2">
                                {q.MultipleChoicesAnswer.map((choice) => (
                                    <label key={choice.idMultipleChoicesAnswer} className="block">
                                        <input
                                            type="radio"
                                            name={`question-${q.idQuestion}`}
                                            value={choice.idMultipleChoicesAnswer}
                                            checked={answers[q.idQuestion] === choice.idMultipleChoicesAnswer}
                                            onChange={() =>
                                                handleAnswerChange(q.idQuestion, choice.idMultipleChoicesAnswer)
                                            }
                                        />
                                        <span className="ml-2">{choice.name}</span>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <input
                                type="text"
                                className="border rounded px-2 py-1 w-full"
                                placeholder="Votre réponse"
                                value={answers[q.idQuestion] || ""}
                                onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value)}
                            />
                        )}
                    </div>
                ))}

                <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >
                    Envoyer
                </button>
            </form>
        </div>
    );
}