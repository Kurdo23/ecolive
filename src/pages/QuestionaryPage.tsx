/**
 * Page principale du questionnaire d'empreinte carbone.
 *
 * Cette page contient :
 * - Un en-tête avec le titre et la description du questionnaire.
 * - Le composant `QuestionaryForm` qui gère l'affichage des questions et la soumission des réponses.
 *
 * Composants utilisés :
 * - `Card`, `CardHeader`, `CardTitle`, `CardDescription` pour structurer l'affichage.
 * - `QuestionaryForm` pour afficher et gérer le formulaire du questionnaire.
 *
 * @returns Le JSX de la page de questionnaire.
 *
 * @example
 * ```tsx
 * // Affichage de la page de questionnaire
 * <QuestionaryPage />
 * ```
 */

import QuestionaryForm from "@/components/Question/QuestionaryForm";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

//TODO : système de cache
//TODO : récupérer les réponses de l'utilisateur quand il refait un nouveau questionnaire
//TODO : corriger les entrées dans la db et ajouter plus de dépendences
export default function QuestionaryPage() {
    return (
        <div className="max-w-4xl mx-auto p-6 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">Questionnaire</CardTitle>
                    <CardDescription>
                        Répondez aux questions pour calculer votre impact environnemental.
                    </CardDescription>
                </CardHeader>
            </Card>
            <QuestionaryForm />
        </div>
    );
}
