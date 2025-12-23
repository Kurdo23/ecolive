/**
 * EXEMPLE D'UTILISATION DU SYSTÈME DE FORMULAIRES UNIFORMISÉ
 *
 * Ce fichier montre comment refactoriser le formulaire de création de défi
 * avec les nouveaux composants réutilisables.
 */

import { useState } from "react";
import { FormDialog } from "@/components/ui/form/FormDialog";
import { useFormState } from "@/hooks/useFormState";
import { required, minValue, dateAfter, fileType, fileSize } from "@/utils/validation";
import type { FormFieldConfig } from "@/types/form.types";
import { toast } from "sonner";
import { Target } from "lucide-react";

export function ChallengeFormExample() {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [badgePreview, setBadgePreview] = useState<string | null>(null);

    // Configuration des champs du formulaire
    const formFields: FormFieldConfig[] = [
        {
            name: "title",
            label: "Titre du défi",
            type: "text",
            placeholder: "Ex : Transport vert",
            required: true,
        },
        {
            name: "description",
            label: "Description",
            type: "textarea",
            placeholder: "Décrivez le défi...",
            rows: 3,
            required: true,
        },
        {
            name: "startDate",
            label: "Date de début",
            type: "date",
            required: true,
        },
        {
            name: "endDate",
            label: "Date de fin",
            type: "date",
            required: true,
        },
        {
            name: "experience",
            label: "Points d'expérience",
            type: "number",
            placeholder: "Ex : 50",
            min: 0,
            required: true,
        },
        {
            name: "objective",
            label: "Objectif de réduction CO₂ (%)",
            type: "number",
            placeholder: "Ex : 5",
            min: 0,
            max: 100,
            required: true,
        },
    ];

    // Configuration des champs du badge (section séparée)
    const badgeFields: FormFieldConfig[] = [
        {
            name: "badgeName",
            label: "Nom du badge",
            type: "text",
            placeholder: "Ex : Champion du climat",
        },
        {
            name: "badgeDescription",
            label: "Description du badge",
            type: "textarea",
            rows: 2,
        },
        {
            name: "badgeImage",
            label: "Image du badge",
            type: "file",
            accept: "image/*",
        },
    ];

    // Configuration de la validation
    const validationRules = {
        title: [required(), minValue(3, "Le titre doit contenir au moins 3 caractères")],
        description: [required(), minValue(10, "La description doit contenir au moins 10 caractères")],
        startDate: [required()],
        endDate: [required(), dateAfter("startDate", "La date de fin doit être après la date de début")],
        experience: [required(), minValue(0, "L'expérience doit être positive")],
        objective: [
            required(),
            minValue(0, "L'objectif doit être positif"),
            minValue(100, "L'objectif ne peut pas dépasser 100%")
        ],
        badgeImage: [
            fileType(['image/*'], "Le fichier doit être une image"),
            fileSize(5, "L'image ne peut pas dépasser 5MB")
        ],
    };

    // Utilisation du hook useFormState
    const form = useFormState({
        initialValues: {
            title: "",
            description: "",
            startDate: "",
            endDate: "",
            experience: 0,
            objective: 0,
            badgeName: "",
            badgeDescription: "",
            badgeImage: null,
        },
        validationRules,
        onSubmit: async (values) => {
            try {
                // Ici, vous appelleriez votre API pour créer le défi
                console.log("Creating challenge with values:", values);

                // Simuler un appel API
                await new Promise(resolve => setTimeout(resolve, 1000));

                toast.success("Défi créé avec succès 🎉");
                setIsCreateDialogOpen(false);
                form.reset();
                setBadgePreview(null);
            } catch (error) {
                toast.error("Erreur lors de la création du défi");
                console.error(error);
            }
        },
    });

    const handleCancel = () => {
        form.reset();
        setBadgePreview(null);
        setIsCreateDialogOpen(false);
    };

    // Section badge personnalisée
    const badgeSection = (
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-4">
            <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                <Target className="h-5 w-5 text-blue-600" />
                Badge associé (facultatif)
            </h3>

            {badgeFields.map((field) => (
                <div key={field.name}>
                    {/* Les champs du badge seront rendus ici via FormDialog */}
                </div>
            ))}
        </div>
    );

    return (
        <div>
            <button onClick={() => setIsCreateDialogOpen(true)}>
                Créer un défi
            </button>

            <FormDialog
                open={isCreateDialogOpen}
                onOpenChange={setIsCreateDialogOpen}
                title="Créer un nouveau défi"
                description="Renseignez les informations du défi."
                fields={[...formFields, ...badgeFields]}
                values={form.values}
                errors={form.errors}
                isSubmitting={form.isSubmitting}
                onFieldChange={form.setValue}
                onSubmit={form.handleSubmit}
                onCancel={handleCancel}
                submitLabel="Créer le défi"
                filePreviews={{ badgeImage: badgePreview }}
                onFilePreview={(fieldName, preview) => {
                    if (fieldName === 'badgeImage') {
                        setBadgePreview(preview);
                    }
                }}
            />
        </div>
    );
}

/**
 * AVANTAGES DE CETTE APPROCHE :
 *
 * 1. RÉUTILISABILITÉ : Le même composant FormDialog peut être utilisé partout
 * 2. VALIDATION CENTRALISÉE : Toutes les règles de validation sont dans un seul endroit
 * 3. MOINS DE CODE : Pas besoin de répéter la structure HTML pour chaque formulaire
 * 4. TYPAGE FORT : TypeScript garantit la cohérence des types
 * 5. MAINTENANCE FACILE : Un changement dans FormDialog se répercute partout
 * 6. ERREURS GÉRÉES : Les erreurs sont affichées automatiquement sous chaque champ
 * 7. ÉTAT GÉRÉ : Le hook useFormState gère tout l'état du formulaire
 * 8. EXTENSIBLE : Facile d'ajouter de nouveaux types de champs ou validations
 */
