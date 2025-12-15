import { type FormEvent, useState } from "react";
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
import { Loader2, Trophy } from "lucide-react";
import { toast } from "sonner";

export default function CreateChallengePage() {
    const { idGroup } = useParams<{ idGroup: string }>();
    const navigate = useNavigate();
    const { createChallenge, isLoadingAction, actionError } = useChallengesStore();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [startDateTime, setStartDateTime] = useState("");
    const [endDateTime, setEndDateTime] = useState("");
    const [objective, setObjective] = useState<number | "">("");
    const [formError, setFormError] = useState<string | null>(null);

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
            const challenge = await createChallenge({
                idGroup: Number(idGroup),
                name: name.trim(),
                description: description.trim() || undefined,
                startDateTime: new Date(startDateTime).toISOString(),
                endDateTime: new Date(endDateTime).toISOString(),
                objective: Number(objective),
            });

            toast.success("Défi créé avec succès !");
            navigate(`/challenges/${challenge.idChallenge}`);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Card className="border-2 border-gray-200 shadow-lg">
                <CardHeader className="space-y-3 pb-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#112A46] text-white">
                            <Trophy className="w-5 h-5" />
                        </div>
                        <CardTitle className="text-2xl text-[#112A46]">Créer un défi</CardTitle>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        Créez un défi pour mobiliser les membres de votre communauté autour
                        de la réduction de l'empreinte carbone.
                    </p>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-5">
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
                            onClick={() => navigate(`/groups/${idGroup}`)}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoadingAction}
                            className="bg-[#112A46] text-white hover:bg-[#1a3f5e]"
                        >
                            {isLoadingAction && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Créer le défi
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
