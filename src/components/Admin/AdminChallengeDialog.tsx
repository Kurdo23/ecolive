import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

type ChallengeDialogProps = {
    open: boolean
    mode: "create" | "update"
    onClose: () => void
    onSubmit: () => void
    title: string
    setTitle: (v: string) => void
    description: string
    setDescription: (v: string) => void
    startDate: string
    setStartDate: (v: string) => void
    endDate: string
    setEndDate: (v: string) => void
    experience: number | ""
    setExperience: (v: number | "") => void
    objective: string
    setObjective: (v: string) => void
    badgeName: string
    setBadgeName: (v: string) => void
    badgeDescription: string
    setBadgeDescription: (v: string) => void
    badgePreview: string | null
    handleSelectBadgeImage: (e: React.ChangeEvent<HTMLInputElement>) => void
    onDeleteBadge?: () => void
    today: string
}

export function ChallengeDialog({
                                    open,
                                    mode,
                                    onClose,
                                    onSubmit,
                                    title,
                                    setTitle,
                                    description,
                                    setDescription,
                                    startDate,
                                    setStartDate,
                                    endDate,
                                    setEndDate,
                                    experience,
                                    setExperience,
                                    objective,
                                    setObjective,
                                    badgeName,
                                    setBadgeName,
                                    badgeDescription,
                                    setBadgeDescription,
                                    badgePreview,
                                    handleSelectBadgeImage,
                                    onDeleteBadge,
                                    today,
                                }: ChallengeDialogProps) {
    const isUpdate = mode === "update"

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-xl rounded-3xl bg-white p-8 shadow-2xl border-none overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black text-center text-emerald-600">
                        {isUpdate ? "Modifier le défi" : "Créer un défi"}
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 mt-6">
                    {/* TITRE */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Titre du défi <span className="text-red-500">*</span>
                        </label>
                        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Réduire ma consommation de CO2" />
                    </div>

                    {/* DESCRIPTION */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décris le défi en quelques mots" />
                    </div>

                    {/* DATES */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Date de début <span className="text-red-500">*</span>
                            </label>
                            <Input type="date" min={today} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Date de fin <span className="text-red-500">*</span>
                            </label>
                            <Input type="date" min={today} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                        </div>
                    </div>

                    {/* XP & OBJECTIF */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Points d'expérience <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="number"
                                min={0}
                                value={experience}
                                onChange={(e) => setExperience(e.target.value === "" ? "" : Math.max(0, Number(e.target.value)))}
                                placeholder="Ex: 50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Objectif CO2 (%) <span className="text-red-500">*</span>
                            </label>
                            <Input type="number" min={0} value={objective} onChange={(e) => setObjective(e.target.value)} placeholder="Ex: 10" />
                        </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* SECTION BADGE */}
                    <div className="space-y-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-emerald-700 flex items-center gap-2">🏆 Récompense (Badge)</h3>
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider italic">Facultatif</span>
                        </div>

                        <p className="text-xs text-slate-500 pb-2 border-b border-slate-200">
                            Si vous remplissez l'un des champs ci-dessous, tous les champs du badge deviennent obligatoires.
                        </p>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nom du badge</label>
                            <Input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} placeholder="Ex: Champion du climat" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Description du badge</label>
                            <Textarea value={badgeDescription} onChange={(e) => setBadgeDescription(e.target.value)} placeholder="Ex: Félicitations pour vos efforts !" />
                        </div>

                        <input type="file" hidden id="badgeFile" accept="image/*" onChange={handleSelectBadgeImage} />

                        <Button
                            type="button"
                            variant="outline"
                            className="w-full flex justify-center gap-2 py-2 border-dashed border-2 border-emerald-400 hover:bg-emerald-100 transition bg-white"
                            onClick={() => document.getElementById("badgeFile")?.click()}
                        >
                            📷 {badgePreview ? "Changer l'image" : "Choisir une image"}
                        </Button>

                        {badgePreview && (
                            <div className="relative mt-6 mx-auto w-32 h-32">
                                <div className="w-full h-full rounded-full border-4 border-emerald-500 overflow-hidden shadow-lg bg-white">
                                    <img src={badgePreview} alt="Aperçu" className="w-full h-full object-cover" />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const fileInput = document.getElementById("badgeFile") as HTMLInputElement | null;
                                        if (fileInput) fileInput.value = "";
                                        if (onDeleteBadge) onDeleteBadge();
                                    }}
                                    className="absolute top-0 right-0 transform translate-x-1/4 -translate-y-1/4 w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white shadow-lg hover:bg-red-700 hover:scale-110 transition-all border-2 border-white z-30"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex gap-3 mt-10">
                    <Button variant="ghost" className="flex-1 rounded-xl" onClick={onClose}>Annuler</Button>
                    <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md" onClick={onSubmit}>
                        {isUpdate ? "Enregistrer les modifications" : "Créer le défi"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}