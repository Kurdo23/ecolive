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
    TypeQuestion?: { name: string };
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
        return q.questiondependency.every((dep) => {
            const parentAnswer = answers[dep.idparentquestion];
            if (dep.freetextcondition && dep.freetextcondition.length > 0) {
                return String(parentAnswer) === String(dep.freetextcondition[0].expectedValue);
            }
            if (dep.multiplechoicecondition && dep.multiplechoicecondition.length > 0) {
                return Number(parentAnswer) === Number(dep.multiplechoicecondition[0].expectedchoice);
            }
            return false;
        });
    };

    const renderQuestion = (q: Question) => (
        <div key={q.idQuestion} className="border p-4 rounded bg-white mt-2">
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
    );

    // Filtrer les questions de la catégorie active
    const filteredQuestions = questions.filter(
        (q) => (q.TypeQuestion?.name ?? "Autres") === activeCategory
    );

    if (loading) return <p className="text-center text-gray-500">Chargement des questions...</p>;
    if (error) return <p className="text-center text-red-500">Erreur : {error}</p>;

    return (
        <div>
            <div className="flex space-x-4 mb-6 border-b pb-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded ${activeCategory === cat ? "bg-green-600 text-white" : "bg-gray-200 hover:bg-gray-300"}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {filteredQuestions
                    .filter((q) => !q.questiondependency || q.questiondependency.length === 0) // Afficher uniquement les mères ici
                    .map((parent) => (
                        <div key={parent.idQuestion}>
                            {renderQuestion(parent)}
                            {/* Afficher les enfants dépendants uniquement si visibles */}
                            {questions
                                .filter((child) =>
                                    child.questiondependency?.some((dep) => dep.idparentquestion === parent.idQuestion)
                                )
                                .filter(isQuestionVisible)
                                .map((child) => (
                                    <div className="ml-6">{renderQuestion(child)}</div>
                                ))}
                        </div>
                    ))}
                <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Envoyer
                </button>
            </form>
        </div>
    );
}