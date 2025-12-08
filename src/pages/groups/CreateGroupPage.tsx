import {type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGroupsStore } from "@/store/useGroupsStore";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Users } from "lucide-react";

export default function CreateGroupPage() {
    const navigate = useNavigate();
    const { createGroup, isLoadingAction, actionError } = useGroupsStore();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [logo, setLogo] = useState("");
    const [isPublic, setIsPublic] = useState(true);
    const [isCertified, setIsCertified] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!name.trim()) {
            setFormError("Le nom de la communauté est obligatoire.");
            return;
        }

        try {
            const group = await createGroup({
                name: name.trim(),
                description: description.trim() || undefined,
                logo: logo.trim() || undefined,
                isPublic: isPublic,
                isCertified: isCertified,
                isVisible: isVisible,
                isSoftDelete: false,
                timestamp:new Date().toISOString()
            });

            // Redirection vers la page de la nouvelle communauté
            navigate(`/groups/${group.idGroup}`);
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
                            <Users className="w-5 h-5" />
                        </div>
                        <CardTitle className="text-2xl text-[#112A46]">Créer une communauté</CardTitle>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        Créez une communauté (publique ou privée) pour fédérer des membres
                        autour de la réduction de l'empreinte carbone.
                    </p>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-5">
                        {/* Nom */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Nom de la communauté <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                placeholder="Ex: Équipe Développement, Green Team, etc."
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full min-h-[100px] rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all resize-none"
                                placeholder="Expliquez le but de la communauté, les règles, etc."
                            />
                        </div>

                        {/* Logo (URL simple pour l'instant) */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Logo (URL d'image, optionnel)
                            </label>
                            <input
                                type="text"
                                value={logo}
                                onChange={(e) => setLogo(e.target.value)}
                                className="w-full rounded-lg border-2 border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#112A46] focus:border-transparent transition-all"
                                placeholder="https://exemple.com/mon-logo.png"
                            />
                        </div>

                        {/* Séparateur visuel */}
                        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2" />

                        {/* Public / privé */}
                        <div className="space-y-3">
                            <label className="text-sm font-semibold text-[#112A46]">Visibilité</label>
                            <div className="flex flex-col gap-3 text-sm">
                                <label className="flex items-start gap-3 p-3 rounded-lg border-2 border-gray-200 cursor-pointer hover:bg-gray-50/50 transition-all has-[:checked]:border-[#112A46] has-[:checked]:bg-blue-50/30">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={isPublic}
                                        onChange={() => setIsPublic(true)}
                                        className="mt-0.5"
                                    />
                                    <div>
                                        <span className="font-semibold text-[#112A46]">Publique</span>
                                        <p className="text-xs text-gray-600 mt-0.5">
                                            Tout le monde peut rejoindre directement
                                        </p>
                                    </div>
                                </label>

                                <label className="flex items-start gap-3 p-3 rounded-lg border-2 border-gray-200 cursor-pointer hover:bg-gray-50/50 transition-all has-[:checked]:border-[#112A46] has-[:checked]:bg-blue-50/30">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={!isPublic}
                                        onChange={() => setIsPublic(false)}
                                        className="mt-0.5"
                                    />
                                    <div>
                                        <span className="font-semibold text-[#112A46]">Privée</span>
                                        <p className="text-xs text-gray-600 mt-0.5">
                                            Adhésion sur demande, validée par un modérateur
                                        </p>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Communauté certifiée */}
                        <div className="space-y-3">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Options avancées
                            </label>
                            <label className="flex items-start gap-3 p-3 rounded-lg border-2 border-gray-200 cursor-pointer hover:bg-gray-50/50 transition-all has-[:checked]:border-amber-400 has-[:checked]:bg-amber-50/30">
                                <input
                                    type="checkbox"
                                    checked={isCertified}
                                    onChange={(e) => setIsCertified(e.target.checked)}
                                    className="mt-0.5"
                                />
                                <div className="flex-1">
                                    <span className="font-semibold text-[#112A46]">Communauté certifiée</span>
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        Pour les entreprises ou organisations officielles
                                    </p>
                                </div>
                            </label>
                        </div>

                        {/* Visibilité dans la liste */}
                        <div className="space-y-3">
                            <label className="flex items-start gap-3 p-3 rounded-lg border-2 border-gray-200 cursor-pointer hover:bg-gray-50/50 transition-all has-[:checked]:border-[#112A46] has-[:checked]:bg-blue-50/30">
                                <input
                                    type="checkbox"
                                    checked={isVisible}
                                    onChange={(e) => setIsVisible(e.target.checked)}
                                    className="mt-0.5"
                                />
                                <div className="flex-1">
                                    <span className="font-semibold text-[#112A46]">Visible dans la liste des communautés</span>
                                    <p className="text-xs text-gray-600 mt-0.5">
                                        Si décoché, seules les invitations directes permettront de rejoindre
                                    </p>
                                </div>
                            </label>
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
                                    Erreur lors de la création de la communauté.
                                </p>
                            </div>
                        )}
                    </CardContent>

                    <CardFooter className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/groups")}
                            className="border-gray-300 hover:bg-gray-50"
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoadingAction}
                            className="bg-[#112A46] text-white hover:bg-[#1a3f5e] shadow-md hover:shadow-lg transition-all"
                        >
                            {isLoadingAction && (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            )}
                            Créer la communauté
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
