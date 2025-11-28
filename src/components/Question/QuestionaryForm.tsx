
import { useEffect, useState } from "react";
import { useQuestionStore } from "@/store/useQuestionStore";
import { useQuestionaryStore } from "@/store/useQuestionaryStore";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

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
    const { submitQuestionary, loading: sending, error: sendError, success } = useQuestionaryStore();
    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<
        Record<number, { value: string | number; isMultipleChoice: boolean }>
    >({});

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

    const handleAnswerChange = (
        idQuestion: number,
        value: string | number,
        isMultipleChoice: boolean
    ) => {
        setAnswers((prev) => ({ ...prev, [idQuestion]: { value, isMultipleChoice } }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const userId = useAuthStore.getState().session?.user?.id;
        if (!userId) {
            alert("Utilisateur non connecté.");
            return;
        }
        await submitQuestionary(userId, answers, false);
    };

    const isQuestionVisible = (q: Question): boolean => {
        if (!q.questiondependency || q.questiondependency.length === 0) return true;
        return q.questiondependency.every((dep) => {
            const parentAnswer = answers[dep.idparentquestion]?.value;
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
        <Card key={q.idQuestion} className="p-4 space-y-4">
            <CardHeader>
                <CardTitle>{q.description}</CardTitle>
            </CardHeader>
            <CardContent>
                {q.MultipleChoicesAnswer && q.MultipleChoicesAnswer.length > 0 ? (
                    <RadioGroup
                        onValueChange={(val) => handleAnswerChange(q.idQuestion, Number(val), true)}
                        value={String(answers[q.idQuestion]?.value ?? "")}
                    >
                        {q.MultipleChoicesAnswer.map((choice) => (
                            <div key={choice.idMultipleChoicesAnswer} className="flex items-center space-x-2">
                                <RadioGroupItem value={String(choice.idMultipleChoicesAnswer)} />
                                <label>{choice.name}</label>
                            </div>
                        ))}
                    </RadioGroup>
                ) : (
                    <Input
                        placeholder="Votre réponse"
                        value={answers[q.idQuestion]?.value ?? ""}
                        onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value, false)}
                    />
                )}
            </CardContent>
        </Card>
    );

    const filteredQuestions = questions.filter(
        (q) => (q.TypeQuestion?.name ?? "Autres") === activeCategory
    );

    if (loading) return <Skeleton className="h-10 w-full" />;
    if (error) return <Alert variant="destructive">Erreur : {error}</Alert>;

    return (
        <div className="space-y-8">
            <Tabs
                defaultValue={categories.length > 0 ? categories[0] : "Autres"}
                onValueChange={setActiveCategory}
            >
                <TabsList className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                        <TabsTrigger key={cat} value={cat}>
                            {cat}
                        </TabsTrigger>
                    ))}
                </TabsList>
                <TabsContent value={activeCategory}>
                    <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                        {filteredQuestions
                            .filter((q) => !q.questiondependency || q.questiondependency.length === 0)
                            .map((parent) => (
                                <div key={parent.idQuestion} className="space-y-4">
                                    {renderQuestion(parent)}
                                    {questions
                                        .filter((child) =>
                                            child.questiondependency?.some(
                                                (dep) => dep.idparentquestion === parent.idQuestion
                                            )
                                        )
                                        .filter(isQuestionVisible)
                                        .map((child) => (
                                            <div className="ml-6" key={child.idQuestion}>
                                                {renderQuestion(child)}
                                            </div>
                                        ))}
                                </div>
                            ))}
                        <Button type="submit" className="w-full" disabled={sending}>
                            {sending ? "Envoi en cours..." : "Envoyer"}
                        </Button>
                    </form>

                    {/* Feedback utilisateur */}
                    {sendError && (
                        <Alert variant="destructive" className="mt-4">
                            ❌ Erreur : {sendError}
                        </Alert>
                    )}
                    {success && (
                        <Alert variant="default" className="mt-4">
                            ✅ Questionnaire envoyé avec succès !
                        </Alert>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
