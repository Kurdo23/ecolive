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
        <div className="max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#77DD77]" />
                        <CardTitle>Créer une communauté</CardTitle>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                        Créez une communauté (publique ou privée) pour fédérer des membres
                        autour de la réduction de l’empreinte carbone.
                    </p>
                </CardHeader>

                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        {/* Nom */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium">
                                Nom de la communauté <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#77DD77]"
                                placeholder="Ex: Équipe Développement, Green Team, etc."
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#77DD77]"
                                placeholder="Expliquez le but de la communauté, les règles, etc."
                            />
                        </div>

                        {/* Logo (URL simple pour l’instant) */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium">
                                Logo (URL d’image, optionnel)
                            </label>
                            <input
                                type="text"
                                value={logo}
                                onChange={(e) => setLogo(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#77DD77]"
                                placeholder="https://exemple.com/mon-logo.png"
                            />
                        </div>

                        {/* pile : Public / privé */}
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Visibilité</label>
                            <div className="flex flex-col gap-2 text-sm">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={isPublic}
                                        onChange={() => setIsPublic(true)}
                                    />
                                    <span>
                    <span className="font-medium">Publique</span>{" "}
                                        <span className="text-muted-foreground">
                      (tout le monde peut rejoindre directement)
                    </span>
                  </span>
                                </label>

                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        name="visibility"
                                        checked={!isPublic}
                                        onChange={() => setIsPublic(false)}
                                    />
                                    <span>
                    <span className="font-medium">Privée</span>{" "}
                                        <span className="text-muted-foreground">
                      (adhésion sur demande, validée par un modérateur)
                    </span>
                  </span>
                                </label>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">
                                Communauté certifiée ?
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={isCertified}
                                    onChange={(e) => setIsCertified(e.target.checked)}
                                />
                                <span>
                  <span className="font-medium">Oui</span>{" "}
                                    <span className="text-muted-foreground">
                    (par exemple : entreprise ou organisation officielle)
                  </span>
                </span>
                            </label>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">
                                Visibilité dans la liste
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={isVisible}
                                    onChange={(e) => setIsVisible(e.target.checked)}
                                />
                                <span>
                  <span className="font-medium">Visible dans la liste des communautés</span>{" "}
                                    <span className="text-muted-foreground">
                    (si décoché, seules les invitations par pseudo permettront de rejoindre)
                  </span>
                </span>
                            </label>
                        </div>

                        {/* Erreurs */}
                        {formError && (
                            <p className="text-sm text-red-500">{formError}</p>
                        )}
                        {actionError && (
                            <p className="text-sm text-red-500">
                                Erreur lors de la création de la communauté.
                            </p>
                        )}
                    </CardContent>

                    <CardFooter className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/groups")}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoadingAction}
                            className="bg-[#77DD77] text-black hover:text-purple-400 hover:brightness-105"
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
