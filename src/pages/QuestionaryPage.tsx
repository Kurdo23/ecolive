import QuestionaryForm from "@/components/Question/QuestionaryForm";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

//TODO : système de cache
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
