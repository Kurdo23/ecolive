import { useEffect, useState } from "react";
import { useQuestionStore } from "@/store/useQuestionStore.tsx";

type Choice = { idMultipleChoicesAnswer: number; name: string; value: number };
type Dependency = {
    idparentquestion: number;
    freetextcondition?: { expectedValue: number }[];
    multiplechoicecondition?: { expectedchoice: number }[];
};
type Question = {
    idQuestion: number;
    description: string;
    TypeQuestion?: { name: string }; // ✅ objet
    MultipleChoicesAnswer?: Choice[];
    questiondependency?: Dependency[];
};

export default function QuestionaryForm() {
    const { questions, categories, loading, error, fetchQuestions } = useQuestionStore();
    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<Record<number, string | number>>({});

    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    useEffect(() => {
        if (categories.length > 0) {
            setActiveCategory(categories[0]);
        } else {
            setActiveCategory("Autres");
        }
    }, [categories]);

    const handleAnswerChange = (idQuestion: number, value: string | number) => {
        setAnswers((prev) => ({ ...prev, [idQuestion]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Réponses :", answers);
        // TODO: envoyer dans EncodedAnswer via Supabase
    };

    const isQuestionVisible = (q: Question): boolean => {
        if (!q.questiondependency || q.questiondependency.length === 0) return true;
        const visible = q.questiondependency.every((dep) => {
            const parentAnswer = answers[dep.idparentquestion];
            let conditionMet = false;
            if (dep.freetextcondition && dep.freetextcondition.length > 0) {
                conditionMet = String(parentAnswer) === String(dep.freetextcondition[0].expectedValue);
            }
            if (dep.multiplechoicecondition && dep.multiplechoicecondition.length > 0) {
                conditionMet = Number(parentAnswer) === Number(dep.multiplechoicecondition[0].expectedchoice);
            }
            console.log(`Dépendance vérifiée pour question ${q.idQuestion}`, {
                parentQuestion: dep.idparentquestion,
                parentAnswer,
                conditionMet,
                dep
            });
            return conditionMet;
        });
        console.log(`Question ${q.idQuestion} visible ?`, visible);
        return visible;
    };

    const filteredQuestions = questions.filter((q) => {
        const typeName = q.TypeQuestion?.name ?? "Autres";
        return typeName === activeCategory;
    });

    if (loading) {
        return <p className="text-center text-gray-500">Chargement des questions...</p>;
    }

    if (error) {
        return <p className="text-center text-red-500">Erreur : {error}</p>;
    }

    return (
        <div>
            <div className="flex space-x-4 mb-6 border-b pb-2">
                {categories.length > 0 ? (
                    categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-4 py-2 rounded ${activeCategory === cat ? "bg-green-600 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
                        >
                            {cat}
                        </button>
                    ))
                ) : (
                    <span className="text-gray-500">Aucune catégorie trouvée</span>
                )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {filteredQuestions.filter(isQuestionVisible).map((q) => (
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
                                            onChange={() => handleAnswerChange(q.idQuestion, choice.idMultipleChoicesAnswer)}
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
                                value={answers[q.idQuestion] ?? ""}
                                onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value)}
                            />
                        )}
                    </div>
                ))}
                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Envoyer
                </button>
            </form>
        </div>
    );
}
