import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useChallengesStore } from "@/store/useChallengesStore";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Trophy, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useFormState } from "@/hooks/useFormState";
import { FormField } from "@/components/ui/form/FormField";
import { required, minValue, maxValue } from "@/utils/validation";
import type { FormFieldConfig } from "@/types/form.types";

const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export default function EditChallengePage() {
    const { idChallenge } = useParams<{ idChallenge: string }>();
    const navigate = useNavigate();
    const {
        currentChallenge,
        fetchChallengeById,
        updateChallenge,
        isLoadingDetails,
        isLoadingAction,
        actionError
    } = useChallengesStore();

    // Configuration des champs de base
    const basicFields: FormFieldConfig[] = [
        {
            name: "name",
            label: "Nom du défi",
            type: "text",
            placeholder: "Ex: Réduire sa consommation d'eau, Déplacement vert...",
            required: true,
        },
        {
            name: "description",
            label: "Description",
            type: "textarea",
            placeholder: "Décrivez l'objectif du défi, les règles, les récompenses...",
            rows: 4,
        },
        {
            name: "objective",
            label: "Objectif de réduction CO2 (%)",
            type: "number",
            placeholder: "Ex: 15",
            required: true,
        },
    ];

    // Hook de formulaire avec validation
    const form = useFormState({
        initialValues: {
            name: "",
            description: "",
            startDateTime: "",
            endDateTime: "",
            objective: 0,
        },
        validationRules: {
            name: [required("Le nom du défi est obligatoire")],
            startDateTime: [required("La date de début est obligatoire")],
            endDateTime: [
                required("La date de fin est obligatoire"),
                (value, allValues) => {
                    if (value && allValues.startDateTime && new Date(value as string) <= new Date(allValues.startDateTime as string)) {
                        return "La date de fin doit être après la date de début";
                    }
                }
            ],
            objective: [
                required("L'objectif est obligatoire"),
                minValue(1, "L'objectif doit être au minimum 1%"),
                maxValue(100, "L'objectif doit être au maximum 100%"),
            ],
        },
        onSubmit: async (values) => {
            try {
                await updateChallenge(Number(idChallenge), {
                    name: (values.name as string).trim(),
                    description: values.description ? (values.description as string).trim() : undefined,
                    startDateTime: new Date(values.startDateTime as string).toISOString(),
                    endDateTime: new Date(values.endDateTime as string).toISOString(),
                    objective: Number(values.objective),
                });

                toast.success("Défi modifié avec succès !");
                navigate(`/challenges/${idChallenge}`);
            } catch (err) {
                console.error(err);
            }
        },
    });

    // Charger le défi au montage
    useEffect(() => {
        if (idChallenge) {
            fetchChallengeById(Number(idChallenge));
        }
    }, [idChallenge, fetchChallengeById]);

    // Pré-remplir le formulaire quand le défi est chargé
    useEffect(() => {
        if (currentChallenge) {
            const startDate = new Date(currentChallenge.startDateTime);
            const endDate = new Date(currentChallenge.endDateTime);

            form.setMultipleValues({
                name: currentChallenge.name,
                description: currentChallenge.description || "",
                startDateTime: formatDateTimeLocal(startDate),
                endDateTime: formatDateTimeLocal(endDate),
                objective: currentChallenge.objective,
            });
        }
    }, [currentChallenge]);

    if (isLoadingDetails) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-[#112A46]" />
            </div>
        );
    }

    if (!currentChallenge) {
        return (
            <div className="max-w-2xl mx-auto">
                <Card>
                    <CardContent className="p-8 text-center">
                        <p className="text-sm text-muted-foreground">
                            Défi introuvable.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const isActive = currentChallenge.status === 'active';

    return (
        <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="border-2 border-gray-200 shadow-lg">
                <CardHeader className="space-y-3 pb-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#112A46] text-white">
                            <Trophy className="w-5 h-5" />
                        </div>
                        <CardTitle className="text-2xl text-[#112A46]">Modifier le défi</CardTitle>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        Modifiez les détails de votre défi communautaire.
                    </p>
                </CardHeader>

                <form onSubmit={form.handleSubmit}>
                    <CardContent className="space-y-5">
                        {/* Warning si défi en cours */}
                        {isActive && (
                            <Alert className="border-yellow-200 bg-yellow-50">
                                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                <AlertDescription className="text-yellow-800">
                                    Attention ! Ce défi est en cours. Modifier les dates peut affecter
                                    les participants.
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* Champs de base */}
                        {basicFields.slice(0, 2).map((field) => (
                            <FormField
                                key={field.name}
                                config={field}
                                value={form.values[field.name]}
                                error={form.errors[field.name]}
                                onChange={(value) => form.setValue(field.name, value)}
                            />
                        ))}

                        {/* Dates */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#112A46]">
                                    Date de début <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={form.values.startDateTime as string}
                                    onChange={(e) => form.setValue("startDateTime", e.target.value)}
                                    className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                />
                                {form.errors.startDateTime && (
                                    <p className="text-sm text-red-600">{form.errors.startDateTime}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#112A46]">
                                    Date de fin <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={form.values.endDateTime as string}
                                    onChange={(e) => form.setValue("endDateTime", e.target.value)}
                                    className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                />
                                {form.errors.endDateTime && (
                                    <p className="text-sm text-red-600">{form.errors.endDateTime}</p>
                                )}
                            </div>
                        </div>

                        {/* Objectif CO2 */}
                        <FormField
                            config={basicFields[2]}
                            value={form.values.objective}
                            error={form.errors.objective}
                            onChange={(value) => form.setValue("objective", value)}
                        />
                        <p className="text-xs text-gray-500 -mt-3">
                            Entre 1 et 100%. Ex: 15 pour réduire de 15% l'empreinte carbone.
                        </p>

                        {/* Erreurs */}
                        {actionError && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                                <p className="text-sm text-red-700 font-medium">
                                    {actionError}
                                </p>
                            </div>
                        )}
                    </CardContent>

                    <CardFooter className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate(`/challenges/${idChallenge}`)}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={form.isSubmitting || isLoadingAction}
                            className="bg-[#112A46] text-white hover:bg-[#1a3f5e]"
                        >
                            {(form.isSubmitting || isLoadingAction) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Enregistrer
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
