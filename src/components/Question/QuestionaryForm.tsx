"use client";
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuestionStore } from "@/store/useQuestionStore.ts";
import { useQuestionaryStore } from "@/store/useQuestionaryStore.ts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { Question } from "@/domain/types/Question.ts";
import {useSession} from "@/hooks/useAuth.ts";

export default function QuestionaryForm() {
    const navigate = useNavigate();
    const session = useSession();
    const { questions, categories, loading, error, fetchQuestions, lastAnswers, fetchLastAnswers} = useQuestionStore();
    const {
        submitQuestionary,
        loading: sending,
        error: sendError,
        reset: resetQuestionaryStore,
        resetSuccess,
    } = useQuestionaryStore();

    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<Record<number, { value: string | number; isMultipleChoice: boolean }>>({});

    const validCategories = useMemo(() => {
        return categories
            .map((cat, index) => {
                if (typeof cat === 'string') {
                    return { idCategory: index, name: cat };
                }
                return cat;
            })
            .filter((cat) => cat && cat.name);
    }, [categories]);

    const filteredQuestions = useMemo(() => {
        return questions.filter(
            (q) => (q.TypeQuestion?.name ?? "Autres") === activeCategory
        );
    }, [questions, activeCategory]);

    const totalCarbonFootprint = useMemo(() => {
        let total = 0;
        Object.entries(answers).forEach(([questionId, answer]) => {
            const question = questions.find(q => q.idQuestion === Number(questionId));
            if (!question) return;

            if (answer.isMultipleChoice) {
                const selectedChoice = question.MultipleChoicesAnswer?.find(
                    choice => choice.idMultipleChoicesAnswer === Number(answer.value)
                );
                total += selectedChoice?.value ?? 0;
            } else {
                const numericValue = Number(answer.value);
                if (!isNaN(numericValue) && question.Coeficient.length > 0) {
                    const coefficient = question.Coeficient[0].value ?? 1;
                    total += numericValue * coefficient;
                }
            }
        });
        return total;
    }, [answers, questions]);

    useEffect(() => {
        resetQuestionaryStore();
        resetSuccess();
        setAnswers({});
    }, [resetQuestionaryStore, resetSuccess]);

    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    useEffect(() => {
        if (session?.user?.id) {
            fetchLastAnswers(session.user.id);
        }
    }, [session, fetchLastAnswers]);

    useEffect(() => {
        if (Object.keys(lastAnswers).length > 0) {
            setAnswers(lastAnswers);
        }
    }, [lastAnswers]);

    useEffect(() => {
        if (validCategories.length > 0 && !activeCategory) {
            setActiveCategory(validCategories[0].name);
        }
    }, [validCategories, activeCategory]);

    if (!session) {
        return (
            <Alert variant="destructive">
                Vous devez être connecté pour remplir ce questionnaire.
            </Alert>
        );
    }

    if (loading) return <Skeleton className="h-10 w-full" />;

    if (error) return <Alert variant="destructive">Erreur : {error}</Alert>;

    if (validCategories.length === 0) {
        return (
            <Alert>
                Aucune catégorie disponible. Vérifiez que les données sont correctement chargées.
            </Alert>
        );
    }


    const handleAnswerChange = (idQuestion: number, value: string | number, isMultipleChoice: boolean) => {
        setAnswers(prev => ({ ...prev, [idQuestion]: { value, isMultipleChoice } }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const userId = session.user?.id;
        if (!userId) {
            alert("Erreur : utilisateur non authentifié.");
            return;
        }
        try {
            resetSuccess();
            await submitQuestionary(userId, answers);
            resetQuestionaryStore();
            setAnswers({});
            setActiveCategory(validCategories.length > 0 ? validCategories[0].name : "");
            navigate("/summary");
        } catch (err) {
            console.error("submitQuestionary failed:", err);
        }
    };

    const isQuestionVisible = (q: Question): boolean => {
        if (!q.questiondependency?.length) return true;
        return q.questiondependency.every(dep => {
            const parentAnswer = answers[dep.idparentquestion]?.value;

            if (parentAnswer === undefined || parentAnswer === null || parentAnswer === '') {
                return false;
            }

            if (dep.freetextcondition?.length) {
                const numericParent = Number(parentAnswer);
                const expectedValue = Number(dep.freetextcondition[0].expectedValue);

                if (isNaN(numericParent) || isNaN(expectedValue)) return false;
                return numericParent >= expectedValue;
            }

            if (dep.multiplechoicecondition?.length) {
                return Number(parentAnswer) === Number(dep.multiplechoicecondition[0].expectedchoice);
            }

            return false;
        });
    };

    const renderQuestion = (q: Question) => {
        return (
            <Card key={q.idQuestion} className="p-4 space-y-4">
                <CardHeader>
                    <CardTitle>{q.description}</CardTitle>
                </CardHeader>
                <CardContent>
                    {q.MultipleChoicesAnswer?.length ? (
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
                            type="number"
                            placeholder="Votre réponse"
                            value={answers[q.idQuestion]?.value ?? ""}
                            onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value, false)}
                        />
                    )}
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="space-y-8">

            {totalCarbonFootprint > 0 && (
                <Card className="bg-primary/10 border-primary">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">Empreinte Carbone Estimée</h3>
                                <p className="text-sm text-muted-foreground">Basée sur vos réponses actuelles</p>
                            </div>
                            <div className="text-right">
                                <p className="text-3xl font-bold text-primary">
                                    {totalCarbonFootprint.toFixed(2)}
                                </p>
                                <p className="text-sm text-muted-foreground">kg CO₂</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Tabs value={activeCategory || validCategories[0]?.name || ""} onValueChange={setActiveCategory}>
                {/* Version mobile : Select dropdown */}
                <div className="block md:hidden mb-4">
                    <select
                        value={activeCategory}
                        onChange={(e) => setActiveCategory(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                        {validCategories.map((cat) => (
                            <option key={cat.idCategory} value={cat.name}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Version desktop : Tabs horizontales */}
                <TabsList className="hidden md:flex w-full gap-2">
                    {validCategories.map((cat) => (
                        <TabsTrigger
                            key={cat.idCategory}
                            value={cat.name}
                            className="flex-1 text-sm whitespace-nowrap"
                        >
                            {cat.name}
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value={activeCategory}>
                    <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                        {filteredQuestions
                            .filter((q) => !q.questiondependency?.length)
                            .map((parent) => (
                                <div key={parent.idQuestion} className="space-y-4">
                                    {renderQuestion(parent)}
                                    {questions
                                        .filter((child) =>
                                            child.questiondependency?.some((dep) => dep.idparentquestion === parent.idQuestion)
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
                    {sendError && (
                        <Alert variant="destructive" className="mt-4">
                            ⚠ Erreur lors de l'envoi : {sendError}
                        </Alert>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}