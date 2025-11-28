
import { supabase } from "@/api/supabaseClient";

// TODO : implémenter une edge function pour sécuriser les insertions (rollback en cas d'erreur)
export class QuestionaryService {
    /**
     * Crée un questionnaire et enregistre les réponses (libres et choix multiples).
     * @param userId UUID de l'utilisateur
     * @param answers Objet { idQuestion: { value, isMultipleChoice } }
     * @param isSimulation Indique si c'est une simulation (par défaut TRUE)
     */
    static async submitQuestionary(
        userId: string,
        answers: Record<number, { value: string | number; isMultipleChoice: boolean }>,
        isSimulation: boolean = true // ✅ Par défaut à true
    ): Promise<void> {
        // 1️⃣ Créer le questionnaire
        const { data: questionary, error: qError } = await supabase
            .from("Questionary")
            .insert({
                idUser: userId,
                dateSended: new Date().toISOString(),
                isSimulation, // ✅ Toujours true par défaut
            })
            .select("idQuestionary")
            .single();

        if (qError) throw qError;
        if (!questionary) throw new Error("Impossible de créer le questionnaire.");

        const questionaryId = questionary.idQuestionary;

        // 2️⃣ Préparer les réponses
        const encodedAnswers: { idQuestion: number; idQuestionary: number; value: string | number }[] = [];
        const choices: { idMultipleChoicesAnswer: number; idQuestionary: number }[] = [];

        for (const [idQuestion, { value, isMultipleChoice }] of Object.entries(answers)) {
            if (isMultipleChoice) {
                // ✅ Choix multiples : insérer l'ID du choix
                choices.push({
                    idMultipleChoicesAnswer: Number(value),
                    idQuestionary: questionaryId,
                });
            } else {
                // ✅ Réponse libre : conserver texte si non numérique
                const finalValue = isNaN(Number(value)) ? value : Number(value);
                encodedAnswers.push({
                    idQuestion: Number(idQuestion),
                    idQuestionary: questionaryId,
                    value: finalValue,
                });
            }
        }

        // 3️⃣ Insérer dans Choice (si présent)
        if (choices.length > 0) {
            const { error: choiceError } = await supabase.from("Choice").insert(choices);
            if (choiceError) throw choiceError;
        }

        // 4️⃣ Insérer dans EncodedAnswer (si présent)
        if (encodedAnswers.length > 0) {
            const { error: encodedError } = await supabase.from("EncodedAnswer").insert(encodedAnswers);
            if (encodedError) throw encodedError;
        }
    }
}
