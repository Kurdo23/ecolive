import { type FormEvent, useState, useEffect } from "react";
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

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [startDateTime, setStartDateTime] = useState("");
    const [endDateTime, setEndDateTime] = useState("");
    const [objective, setObjective] = useState<number | "">("");
    const [formError, setFormError] = useState<string | null>(null);

    // Charger le défi au montage
    useEffect(() => {
        if (idChallenge) {
            fetchChallengeById(Number(idChallenge));
        }
    }, [idChallenge, fetchChallengeById]);

    // Pré-remplir le formulaire quand le défi est chargé
    useEffect(() => {
        if (currentChallenge) {
            setName(currentChallenge.name);
            setDescription(currentChallenge.description || "");

            // Convertir les dates ISO en format datetime-local
            const startDate = new Date(currentChallenge.startDateTime);
            const endDate = new Date(currentChallenge.endDateTime);

            setStartDateTime(formatDateTimeLocal(startDate));
            setEndDateTime(formatDateTimeLocal(endDate));
            setObjective(currentChallenge.objective);
        }
    }, [currentChallenge]);

    const formatDateTimeLocal = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);

        // Validation
        if (!name.trim()) {
            setFormError("Le nom du défi est obligatoire.");
            return;
        }

        if (!startDateTime) {
            setFormError("La date de début est obligatoire.");
            return;
        }

        if (!endDateTime) {
            setFormError("La date de fin est obligatoire.");
            return;
        }

        if (new Date(endDateTime) <= new Date(startDateTime)) {
            setFormError("La date de fin doit être après la date de début.");
            return;
        }

        if (objective === "" || objective < 1 || objective > 100) {
            setFormError("L'objectif doit être entre 1 et 100%.");
            return;
        }

        try {
            await updateChallenge(Number(idChallenge), {
                name: name.trim(),
                description: description.trim() || undefined,
                startDateTime: new Date(startDateTime).toISOString(),
                endDateTime: new Date(endDateTime).toISOString(),
                objective: Number(objective),
            });

            toast.success("Défi modifié avec succès !");
            navigate(`/challenges/${idChallenge}`);
        } catch (err) {
            console.error(err);
        }
    };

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

                <form onSubmit={handleSubmit}>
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

                        {/* Nom */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Nom du défi <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                placeholder="Ex: Réduire sa consommation d'eau, Déplacement vert..."
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full min-h-[100px] rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all resize-none"
                                placeholder="Décrivez l'objectif du défi, les règles, les récompenses..."
                            />
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#112A46]">
                                    Date de début <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={startDateTime}
                                    onChange={(e) => setStartDateTime(e.target.value)}
                                    className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-[#112A46]">
                                    Date de fin <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    value={endDateTime}
                                    onChange={(e) => setEndDateTime(e.target.value)}
                                    className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        {/* Objectif CO2 */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Objectif de réduction CO2 (%) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                value={objective}
                                onChange={(e) => setObjective(e.target.value ? Number(e.target.value) : "")}
                                className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                placeholder="Ex: 15"
                                min="1"
                                max="100"
                            />
                            <p className="text-xs text-gray-500">
                                Entre 1 et 100%. Ex: 15 pour réduire de 15% l'empreinte carbone.
                            </p>
                        </div>

                        {/* Erreurs */}
                        {formError && (
                            <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                                <p className="text-sm text-red-700 font-medium">{formError}</p>
                            </div>
                        )}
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
                            disabled={isLoadingAction}
                            className="bg-[#112A46] text-white hover:bg-[#1a3f5e]"
                        >
                            {isLoadingAction && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Enregistrer
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
