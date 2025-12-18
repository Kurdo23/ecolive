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
import { uploadGroupLogo, updateGroupLogo } from "@/api/groups";

export default function CreateGroupPage() {
    const navigate = useNavigate();
    const { createGroup, isLoadingAction, actionError } = useGroupsStore();

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [isPublic, setIsPublic] = useState(true);
    const [isVisible, setIsVisible] = useState(true);
    const [formError, setFormError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validation de type
        if (!file.type.startsWith('image/')) {
            setFormError("Veuillez sélectionner une image valide.");
            return;
        }

        // Validation de taille (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setFormError("L'image ne doit pas dépasser 5 Mo.");
            return;
        }

        setLogoFile(file);
        setFormError(null);

        // Créer la preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setLogoPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveLogo = () => {
        setLogoFile(null);
        setLogoPreview(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setFormError(null);

        if (!name.trim()) {
            setFormError("Le nom de la communauté est obligatoire.");
            return;
        }

        try {
            // Étape 1 : Créer le groupe d'abord
            const group = await createGroup({
                name: name.trim(),
                description: description.trim() || undefined,
                logo: undefined, // Sera mis à jour après l'upload
                isPublic: isPublic,
                isCertified: false, // La certification doit être demandée séparément
                isVisible: isVisible,
                isSoftDelete: false,
                timestamp: new Date().toISOString()
            });

            // Étape 2 : Upload du logo si présent
            if (logoFile) {
                const logoPath = await uploadGroupLogo(group.idGroup, logoFile);
                if (logoPath) {
                    await updateGroupLogo(group.idGroup, logoPath);
                }
            }

            // Étape 3 : Redirection vers la page de la nouvelle communauté
            navigate(`/groups/${group.idGroup}`);
        } catch (err) {
            console.error(err);
            setFormError("Une erreur est survenue lors de la création de la communauté.");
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

                        {/* Logo Upload Section */}
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Logo de la communauté (optionnel)
                            </label>

                            {logoPreview ? (
                                <div className="flex items-center gap-4 p-4 rounded-lg border-2 border-gray-200 bg-gray-50">
                                    <img
                                        src={logoPreview}
                                        alt="Aperçu"
                                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                                    />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{logoFile?.name}</p>
                                        <p className="text-xs text-gray-500">
                                            {logoFile ? (logoFile.size / 1024).toFixed(1) : 0} Ko
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleRemoveLogo}
                                        className="border-red-300 text-red-700 hover:bg-red-50"
                                    >
                                        Supprimer
                                    </Button>
                                </div>
                            ) : (
                                <label className="flex flex-col items-center justify-center w-full h-32 rounded-lg border-2 border-dashed border-gray-300 cursor-pointer hover:bg-gray-50 transition-all">
                                    <div className="flex flex-col items-center py-6">
                                        <svg className="w-8 h-8 mb-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="text-sm text-gray-600">
                                            <span className="font-semibold">Cliquez pour choisir</span> ou glissez une image
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF jusqu'à 5 Mo</p>
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                </label>
                            )}

                            <p className="text-xs text-gray-500">
                                Cette image représentera votre communauté dans toute l'application.
                            </p>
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

                        {/* Information sur la certification */}
                        <div className="space-y-3">
                            <label className="text-sm font-semibold text-[#112A46]">
                                Certification de communauté
                            </label>
                            <div className="p-4 rounded-lg border-2 border-amber-200 bg-amber-50/30">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-700 flex-shrink-0">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                        </svg>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-amber-900 mb-1">
                                            Vous représentez une entreprise ou une organisation officielle ?
                                        </p>
                                        <p className="text-xs text-amber-800 mb-2">
                                            Obtenez le badge certifié pour renforcer la crédibilité de votre communauté.
                                        </p>
                                        <p className="text-xs text-amber-700 italic">
                                            Pour demander la certification, créez d'abord votre communauté, puis contactez notre équipe via la{" "}
                                            <a href="/contact" className="underline font-semibold hover:text-amber-900">
                                                page de contact
                                            </a>
                                            {" "}en précisant le nom de votre communauté et les documents justificatifs.
                                        </p>
                                    </div>
                                </div>
                            </div>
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
