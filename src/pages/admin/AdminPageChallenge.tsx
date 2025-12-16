import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {
    Trophy, Calendar, Target, Award,
    Plus,
    Pencil,
    Trash2,
} from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog"
import {Input} from "@/components/ui/input"
import {Textarea} from "@/components/ui/textarea"
import {Label} from "@/components/ui/label"
import {useChallengeStore} from "@/store/useChallengeAdminStore.ts";
import {useState, useEffect} from "react"
import {toast} from 'sonner'
import type {ChallengeInterface} from "@/domain/interfaces/ChallengeInterface.ts";
import ChallengeSkeleton from "@/components/Admin/AdminSkeletonChallenge.tsx";


export default function AdminPageChallenge() {
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
    const [challengeToUpdate, setChallengeToUpdate] = useState<ChallengeInterface | null>(null)
    const [challengeToDelete, setChallengeToDelete] = useState<ChallengeInterface | null>(null);
    const [badgeName, setBadgeName] = useState("")
    const [badgeImage, setBadgeImage] = useState<File | null>(null)
    const [badgePreview, setBadgePreview] = useState<string | null>(null)


    const [objective, setObjective] = useState("")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    const isLoading = useChallengeStore((state) => state.isLoading)
    const challenges = useChallengeStore((state) => state.challenges)
    const fetchAllChallenges = useChallengeStore((state) => state.fetchChallenges);
    const addChallenge = useChallengeStore((state) => state.addChallenge)
    const updateChallenge = useChallengeStore((state) => state.updateChallenge)
    const deleteChallenge = useChallengeStore((state) => state.deleteChallenge);

    /**
     * Permet de reset les états lorsqu'un formulaire de création n'a pas été fait, évite les états fantôme
     */
    const resetCreateForm = () => {
        setTitle("")
        setDescription("")
        setStartDate("")
        setEndDate("")
        setObjective("")

        setBadgeName("")
        setBadgeImage(null)
        setBadgePreview(null)
    }

    /**
     * Pré remplis le formulaire lorsque l'on souhaite faire une modification
     *
     * @param challenge le défi à afficher
     */
    const openUpdateDialog = (challenge: ChallengeInterface) => {
        setChallengeToUpdate(challenge)

        setTitle(challenge.name)
        setDescription(challenge.description)
        setObjective(String(challenge.objective))
        setStartDate(new Date(challenge.startDateTime).toISOString().split("T")[0])
        setEndDate(new Date(challenge.endDateTime).toISOString().split("T")[0])

        setIsUpdateDialogOpen(true)
    }

    /**
     * Méthode qui va permettre de reset les états des formulaire
     */
    const closeCreateDialog = () => {
        setIsCreateDialogOpen(false)
        resetCreateForm()
    }


    useEffect(() => {
        fetchAllChallenges();
    }, [fetchAllChallenges]);

    /**
     * Gestion d'évènement pour la création d'un nouveau défi
     * TODO : Rajouter la possibilité d'ajouter un badge (nom + image badge)
     */
    const handleCreateChallengeAsync = async () => {
        // validation des champs
        if (!title || !description || !startDate || !endDate || !objective) {
            toast.error("Veuillez remplir tous les champs !");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start.getTime() < today.getTime()) {
            toast.error("La date de début ne peut pas être avant aujourd'hui !");
            return;
        }

        if (end.getTime() < start.getTime()) {
            toast.error("La date de fin ne peut pas être avant la date de début !");
            return;
        }

        const objNumber = Number(objective);
        if (isNaN(objNumber) || objNumber < 0) {
            toast.error("L'objectif doit être un nombre positif !");
            return;
        }

        if (!badgeName || !badgeImage) {
            toast.error("Veuillez renseigner le badge (nom + image)")
            return
        }

        const newChallenge: ChallengeInterface = {
            idChallenge: 0,
            name: title,
            description,
            startDateTime: start,
            endDateTime: end,
            objective: objNumber,
            isDraft: false,
            isActive: true,
            isGlobal: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        try {
            const addVerify = await addChallenge(newChallenge);

            if (addVerify) {
                toast.success("Le défi a été créé avec succès !");
            } else {
                toast.error("Le défi ne s'est pas créé !");
            }

            closeCreateDialog()


        } catch (error) {
            console.error("Erreur création défi :", error);
            toast.error("Erreur lors de la création du défi !");
        }
    }

    /**
     * Permet de mettre à jour un défi
     */
    const handleUpdateChallengeAsync = async () => {
        if (!challengeToUpdate) return

        if (!title || !description || !startDate || !endDate || !objective) {
            toast.error("Veuillez remplir tous les champs !")
            return
        }

        const start = new Date(startDate)
        const end = new Date(endDate)
        const objNumber = Number(objective)

        if (end < start || isNaN(objNumber) || objNumber < 0) {
            toast.error("Données invalides")
            return
        }

        const updatedChallenge: ChallengeInterface = {
            ...challengeToUpdate,
            name: title,
            description,
            startDateTime: start,
            endDateTime: end,
            objective: objNumber,
            updatedAt: new Date(),
        }

        const success = await updateChallenge(challengeToUpdate.idChallenge, updatedChallenge
        )

        if (success) {
            toast.success("Défi modifié avec succès !")
            setIsUpdateDialogOpen(false)
            setChallengeToUpdate(null)
        } else {
            toast.error("Erreur lors de la modification du défi")
        }
    }

    /**
     * Handler pour l'affichage et la gestion des images d'un badge utilisateur
     * @param e
     */
    const handleBadgeImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Sécurité basique
        if (!file.type.startsWith("image/")) {
            toast.error("Le fichier doit être une image")
            return
        }

        setBadgeImage(file)
        setBadgePreview(URL.createObjectURL(file))
    }


    /**
     * Gestion d'évènement pour la suppression d'un défi
     */
    const deleteChallengeAsync = async () => {
        if (!challengeToDelete) return;

        const success = await deleteChallenge(challengeToDelete.idChallenge);
        if (success) {
            toast.success("Défi supprimé avec succès !");
        } else {
            toast.error("Erreur lors de la suppression du défi !");
        }

        setChallengeToDelete(null);
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* En-tête */}
                <div className="flex justify-between items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold text-slate-900">
                            Gestion des défis
                        </h1>
                        <p className="text-slate-600">
                            Créez, modifiez et gérez les défis disponibles pour les utilisateurs
                        </p>
                    </div>
                    <Button
                        className="flex items-center gap-2 px-6 py-3 text-lg font-semibold text-white
                        bg-green-600 rounded-lg shadow-md hover:bg-green-700 hover:shadow-lg transition-all duration-200"
                        onClick={() => setIsCreateDialogOpen(true)}>
                        <Plus className="h-5 w-5"/>
                        Créer un nouveau défi
                    </Button>

                </div>

                {/* Statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Défis créés
                            </CardTitle>
                            <Trophy className="h-4 w-4 text-green-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{challenges.length}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Badges créés
                            </CardTitle>
                            <Target className="h-4 w-4 text-blue-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">0</div>
                        </CardContent>
                    </Card>

                </div>

                {/* Liste des défis */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-slate-900">
                        Liste des défis créés :
                    </h2>

                    <div className="grid grid-cols-1 gap-4">

                        {isLoading ? (
                            <ChallengeSkeleton count={3}/>
                        ) : challenges.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">Aucun défi disponible.</div>
                        ) : (
                            challenges.map((challenge) => (
                                <Card key={challenge.idChallenge} className="hover:shadow-md transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-3">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <CardTitle className="text-lg">
                                                            {challenge.name ?? "Défi sans nom"}
                                                        </CardTitle>

                                                        {challenge.isActive ? (
                                                            <span
                                                                className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                                            Actif
                                                        </span>
                                                        ) : (
                                                            <span
                                                                className="px-2 py-1 rounded-full text-xs bg-slate-200 text-slate-700">
                                                            Inactif
                                                        </span>
                                                        )}
                                                    </div>
                                                    <CardDescription
                                                        className="text-sm md:text-base leading-relaxed break-words">
                                                        Description : {challenge.description ?? "Aucune description"}
                                                    </CardDescription>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button variant="outline" size="icon"
                                                        className="bg-white hover:bg-gray-200"
                                                        onClick={() => openUpdateDialog(challenge)}
                                                >
                                                    <Pencil className="h-4 w-4"/>
                                                </Button>

                                                {/* Bouton suppression via le store */}
                                                <Button variant="destructive" size="icon"
                                                        onClick={() => setChallengeToDelete(challenge)}>
                                                    <Trash2 className="h-4 w-4"/>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="h-4 w-4 text-slate-500"/>
                                                <span>
                                                Du <strong>{new Date(challenge.startDateTime).toLocaleDateString()}</strong>{" "}
                                                    au <strong>{new Date(challenge.endDateTime).toLocaleDateString()}</strong>
                                            </span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Award className="h-4 w-4 text-slate-500"/>
                                                <span>
                                                Objectif de réduction de CO2 en % : <strong>{challenge.objective}</strong>
                                            </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                {/* Création d'un défi*/}
                <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
                        if (!open) {
                            resetCreateForm()
                        }
                        setIsCreateDialogOpen(open)
                    }}
                >
                    <DialogContent className="max-w-2xl bg-white">
                        <div>
                            <DialogHeader>
                                <DialogTitle>Créer un nouveau défi</DialogTitle>
                                <DialogDescription>
                                    Renseignez les informations du défi.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                    <Label>Titre du défi</Label>
                                    <Input placeholder="Ex : Transport vert" value={title}
                                           onChange={e => setTitle(e.target.value)}/>
                                </div>

                                <div className="space-y-2">
                                    <Label>Description</Label>
                                    <Textarea placeholder="Décrivez le défi..." rows={3} value={description}
                                              onChange={e => setDescription(e.target.value)}/>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Date de début</Label>
                                        <Input type="date" value={startDate}
                                               onChange={e => setStartDate(e.target.value)}/>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Date de fin</Label>
                                        <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}/>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Objectif de réduction d'émission de Co2 (pourcentage)</Label>
                                    <Input
                                        type="number"
                                        placeholder="Ex : 5 pour 5%"
                                        value={objective}
                                        onChange={e => setObjective(e.target.value)}
                                    />
                                </div>
                                {/* Badge */}
                                <div className="border rounded-lg p-4 space-y-4">
                                    <h3 className="font-semibold text-slate-800">Badge associé au défi</h3>

                                    <div className="space-y-2">
                                        <Label>Nom du badge</Label>
                                        <Input
                                            placeholder="Ex : Champion du climat"
                                            value={badgeName}
                                            onChange={e => setBadgeName(e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Image du badge</Label>
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleBadgeImageChange}
                                        />
                                    </div>

                                    {badgePreview && (
                                        <div className="flex items-center gap-4 mt-2">
                                            <img src={badgePreview} alt="Prévisualisation badge" className="h-16 w-16 object-cover rounded-md border"/>
                                            <span className="text-sm text-slate-600">
                                                Aperçu du badge
                                            </span>
                                        </div>
                                    )}
                                </div>

                            </div>

                            <DialogFooter>
                                <Button variant="outline" onClick={closeCreateDialog}>
                                    Annuler
                                </Button>

                                <Button className="bg-green-600 hover:bg-green-700"
                                        onClick={handleCreateChallengeAsync}>
                                    Créer le défi
                                </Button>
                            </DialogFooter>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Modification d'un défi*/}
                <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
                    <DialogContent className="max-w-2xl bg-white">
                        <DialogHeader>
                            <DialogTitle>Modifier le défi</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations du défi.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Titre du défi</Label>
                                <Input placeholder="Ex : Transport vert" value={title}
                                       onChange={e => setTitle(e.target.value)}/>
                            </div>

                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea placeholder="Décrivez le défi..." rows={3} value={description}
                                          onChange={e => setDescription(e.target.value)}/>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Date de début</Label>
                                    <Input type="date" value={startDate}
                                           onChange={e => setStartDate(e.target.value)}/>
                                </div>

                                <div className="space-y-2">
                                    <Label>Date de fin</Label>
                                    <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}/>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Objectif de réduction d'émission de Co2 (pourcentage)</Label>
                                <Input
                                    type="number"
                                    placeholder="Ex : 5 pour 5%"
                                    value={objective}
                                    onChange={e => setObjective(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setIsUpdateDialogOpen(false)
                                    setChallengeToUpdate(null)
                                }}
                            >
                                Annuler
                            </Button>

                            <Button
                                className="bg-green-600 hover:bg-green-700"
                                onClick={handleUpdateChallengeAsync}
                            >
                                Enregistrer les modifications
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>


                {/* Suppresion d'un défi*/}
                <Dialog open={!!challengeToDelete} onOpenChange={(open) => {
                    if (!open) setChallengeToDelete(null)
                }}>
                    <DialogContent className="max-w-md bg-white">
                        <DialogHeader>
                            <DialogTitle>Supprimer le défi</DialogTitle>
                            <DialogDescription>
                                Êtes-vous sûr de vouloir supprimer le défi <strong>{challengeToDelete?.name}</strong> ?
                                Cette action est irréversible.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setChallengeToDelete(null)}>
                                Annuler
                            </Button>
                            <Button className="bg-red-600 hover:bg-red-700" onClick={deleteChallengeAsync}>
                                Supprimer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    )
}


