"use client";

import { useEffect, useState } from "react";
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

import type { Question } from "@/domain/types/Question.ts";

/**
 * Composant React pour afficher et gérer un formulaire de questionnaire.
 *
 * - Récupère les questions via `useQuestionStore`.
 * - Permet à l'utilisateur de répondre aux questions (texte libre ou choix multiples).
 * - Gère les dépendances entre questions (affiche les questions enfants uniquement si les conditions sont remplies).
 * - Soumet les réponses via `useQuestionaryStore` et redirige vers la page de résumé après envoi.
 * - Supporte les catégories de questions avec un système d'onglets.
 * - Gère les états de chargement, erreur et envoi.
 *
 * @example
 * ```tsx
 * <QuestionaryForm />
 * ```
 */
export default function QuestionaryForm() {
    const navigate = useNavigate();
    const { session } = useAuthStore();
    const { questions, categories, loading, error, fetchQuestions } = useQuestionStore();
    const {
        submitQuestionary,
        loading: sending,
        error: sendError,
        reset: resetQuestionaryStore,
        //resetSuccess, // <-- Nouveau hook pour reset success
    } = useQuestionaryStore();

    const [activeCategory, setActiveCategory] = useState<string>("");
    const [answers, setAnswers] = useState<Record<number, { value: string | number; isMultipleChoice: boolean }>>({});

    // 🔹 Reset store et réponses à chaque montage
    useEffect(() => {
        resetQuestionaryStore();
        //resetSuccess(); // Reset success au montage pour éviter redirection instantanée
        setAnswers({});
    }, [resetQuestionaryStore, /*resetSuccess*/]);

    // Charger les questions
    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    //TODO : corriger les erreurs dans l'ide
    useEffect(() => {
        if (categories.length > 0) setActiveCategory(categories[0].name);
        else setActiveCategory("Autres");
    }, [categories]);

    // 🔹 Attente de l'initialisation de la session
    //if (initializing) return <Skeleton className="h-12 w-full" />;

    if (!session) {
        return (
            <Alert variant="destructive">
                Vous devez être connecté pour remplir ce questionnaire.
            </Alert>
        );
    }

    const handleAnswerChange = (idQuestion: number, value: string | number, isMultipleChoice: boolean) => {
        setAnswers((prev) => ({ ...prev, [idQuestion]: { value, isMultipleChoice } }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const userId = session.user?.id;
        if (!userId) {
            alert("Erreur : utilisateur non authentifié.");
            return;
        }

        try {
            // 🔹 Reset success avant la soumission
            //resetSuccess();
            await submitQuestionary(userId, answers);

            // 🔹 Reset complet après soumission
            resetQuestionaryStore();
            setAnswers({});
            setActiveCategory(categories.length > 0 ? categories[0].name : "Autres");

            // 🔹 Redirection client-side
            navigate("/summary");
        } catch (err) {
            console.error("submitQuestionary failed:", err);
        }
    };

    const isQuestionVisible = (q: Question): boolean => {
        if (!q.questiondependency?.length) return true;

        return q.questiondependency.every((dep) => {
            const parentAnswer = answers[dep.idparentquestion]?.value;
            if (dep.freetextcondition?.length)
                return String(parentAnswer) === String(dep.freetextcondition[0].expectedValue);
            if (dep.multiplechoicecondition?.length)
                return Number(parentAnswer) === Number(dep.multiplechoicecondition[0].expectedchoice);
            return false;
        });
    };

    const renderQuestion = (q: Question) => (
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
                        placeholder="Votre réponse"
                        value={answers[q.idQuestion]?.value ?? ""}
                        onChange={(e) => handleAnswerChange(q.idQuestion, e.target.value, false)}
                    />
                )}
            </CardContent>
        </Card>
    );

    const filteredQuestions = questions.filter((q) => (q.TypeQuestion?.name ?? "Autres") === activeCategory);

    if (loading) return <Skeleton className="h-10 w-full" />;
    if (error) return <Alert variant="destructive">Erreur : {error}</Alert>;

    return (
        <div className="space-y-8">
            <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                <TabsList className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                        <TabsTrigger key={cat.name} value={cat.name}>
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
                            ❌ Erreur lors de l’envoi : {sendError}
                        </Alert>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
