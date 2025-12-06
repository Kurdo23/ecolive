"use client";
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuestionStore } from "@/store/useQuestionStore.ts";
import { useQuestionaryStore } from "@/store/useQuestionaryStore.ts";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { Question } from "@/domain/types/Question.ts";

export default function QuestionaryForm() {
    const navigate = useNavigate();
    const { session, initializing } = useAuthStore();
    const { questions, categories, loading, error, fetchQuestions } = useQuestionStore();
    const {
        submitQuestionary,
        loading: sending,
        error: sendError,
        reset: resetQuestionaryStore,
        resetSuccess,
    } = useQuestionaryStore();

    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<Record<number, { value: string | number; isMultipleChoice: boolean }>>({});

    // 🔧 TOUS LES HOOKS DOIVENT ÊTRE ICI, AVANT LES RETOURS CONDITIONNELS

    // Filtrer les catégories valides et éviter les doublons
    const validCategories = useMemo(() => {
        // Les catégories peuvent être des strings ou des objets
        return categories
            .map((cat, index) => {
                // Si c'est déjà un string, le transformer en objet
                if (typeof cat === 'string') {
                    return { idCategory: index, name: cat };
                }
                // Si c'est un objet, le garder tel quel
                return cat;
            })
            .filter((cat) => cat && cat.name);
    }, [categories]);

    // Filtrer les questions par catégorie active
    const filteredQuestions = useMemo(() => {
        return questions.filter(
            (q) => (q.TypeQuestion?.name ?? "Autres") === activeCategory
        );
    }, [questions, activeCategory]);

    // Calculer l'empreinte carbone totale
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

    // Reset store et réponses à chaque montage
    useEffect(() => {
        resetQuestionaryStore();
        resetSuccess();
        setAnswers({});
    }, [resetQuestionaryStore, resetSuccess]);

    // Charger les questions
    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    // Debug logs
    useEffect(() => {
        console.log('🔍 Questions:', questions);
        console.log('🔍 Categories brutes:', categories);
        console.log('🔍 Valid Categories:', validCategories);
        console.log('🔍 Active Category:', activeCategory);
        console.log('🔍 Filtered Questions:', filteredQuestions);
        console.log('🔍 Loading:', loading);
        console.log('🔍 Error:', error);
    }, [questions, categories, validCategories, activeCategory, filteredQuestions, loading, error]);

    // Pré-sélectionner la première catégorie valide
    useEffect(() => {
        if (validCategories.length > 0 && !activeCategory) {
            setActiveCategory(validCategories[0].name);
        }
    }, [validCategories, activeCategory]);

    // 🔧 MAINTENANT ON PEUT FAIRE LES RETOURS CONDITIONNELS

    if (initializing) return <Skeleton className="h-12 w-full" />;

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

    // 🔧 FONCTIONS (pas des hooks, peuvent être après les conditions)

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
            if (dep.freetextcondition?.length)
                return String(parentAnswer) === String(dep.freetextcondition[0].expectedValue);
            if (dep.multiplechoicecondition?.length)
                return Number(parentAnswer) === Number(dep.multiplechoicecondition[0].expectedchoice);
            return false;
        });
    };

    const calculateQuestionCO2 = (question: Question, answer: { value: string | number; isMultipleChoice: boolean } | undefined): number => {
        if (!answer) return 0;
        if (answer.isMultipleChoice) {
            const selectedChoice = question.MultipleChoicesAnswer?.find(
                choice => choice.idMultipleChoicesAnswer === Number(answer.value)
            );
            return selectedChoice?.value ?? 0;
        } else {
            const numericValue = Number(answer.value);
            if (!isNaN(numericValue) && question.Coeficient.length > 0) {
                const coefficient = question.Coeficient[0].value ?? 1;
                return numericValue * coefficient;
            }
        }
        return 0;
    };

    const renderQuestion = (q: Question) => {
        const questionCO2 = calculateQuestionCO2(q, answers[q.idQuestion]);
        return (
            <Card key={q.idQuestion} className="p-4 space-y-4">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <CardTitle>{q.description}</CardTitle>
                        {questionCO2 > 0 && (
                            <Badge variant="secondary" className="ml-2">
                                {questionCO2.toFixed(2)} kg CO₂
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {q.MultipleChoicesAnswer?.length ? (
                        <RadioGroup
                            onValueChange={(val) => handleAnswerChange(q.idQuestion, Number(val), true)}
                            value={String(answers[q.idQuestion]?.value ?? "")}
                        >
                            {q.MultipleChoicesAnswer.map((choice) => (
                                <div key={choice.idMultipleChoicesAnswer} className="flex items-center justify-between space-x-2">
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value={String(choice.idMultipleChoicesAnswer)} />
                                        <label>{choice.name}</label>
                                    </div>
                                    {choice.value && (
                                        <span className="text-sm text-muted-foreground">
                                            {choice.value} kg CO₂
                                        </span>
                                    )}
                                </div>
                            ))}
                        </RadioGroup>
                    ) : (
                        <div className="space-y-2">
                            <Input
                                type="number"
                                placeholder="Votre réponse"
                                value={answers[q.idQuestion]?.value ?? ""}
                                onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value, false)}
                            />
                            {q.Coeficient.length > 0 && q.Coeficient[0].value && (
                                <p className="text-sm text-muted-foreground">
                                    Coefficient : {q.Coeficient[0].value}
                                    {q.Coeficient[0].name && ` (${q.Coeficient[0].name})`}
                                </p>
                            )}
                        </div>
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
                <TabsList className="flex flex-wrap gap-2">
                    {validCategories.map((cat) => (
                        <TabsTrigger key={cat.idCategory} value={cat.name}>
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
                            ❌ Erreur lors de l'envoi : {sendError}
                        </Alert>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}