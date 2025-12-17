import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {Award, Calendar, Pencil, Plus, Target, Trash2, Trophy,} from 'lucide-react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import {Input} from "@/components/ui/input"
import {Textarea} from "@/components/ui/textarea"
import {Label} from "@/components/ui/label"
import {useChallengeStore} from "@/store/useChallengeAdminStore.ts";
import {useEffect, useState} from "react"
import {toast} from 'sonner'
import type {ChallengeAdmin} from "@/domain/interfaces/ChallengeAdmin.ts";
import ChallengeSkeleton from "@/components/Admin/AdminSkeletonChallenge.tsx";
import {useBadgeStore} from "@/store/useBadgeStore.ts";
import type {Badge} from "@/domain/interfaces/Badge.ts";


export default function AdminPageChallenge() {
    // Permet de gérer les affichages create, update, delete
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false)
    const [challengeToUpdate, setChallengeToUpdate] = useState<ChallengeAdmin | null>(null)
    const [challengeToDelete, setChallengeToDelete] = useState<ChallengeAdmin | null>(null);

    // Récupérer les états des doonnées des défis et badges
    const [objective, setObjective] = useState("")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [badgeName, setBadgeName] = useState("")
    const [badgeImage, setBadgeImage] = useState<File | null>(null)
    const [badgePreview, setBadgePreview] = useState<string | null>(null)
    const [badgeToUpdate, setBadgeToUpdate] = useState<Badge | null>(null)
    const [badgeUrls, setBadgeUrls] = useState<{ [idBadge: number]: string | null }>({});

    // Méthodes et stores zustand défis
    const isLoading = useChallengeStore((state) => state.isLoading)
    const challenges = useChallengeStore((state) => state.challenges)
    const fetchAllChallenges = useChallengeStore((state) => state.fetchChallenges);
    const addChallenge = useChallengeStore((state) => state.addChallenge)
    const updateChallenge = useChallengeStore((state) => state.updateChallenge)
    const deleteChallenge = useChallengeStore((state) => state.deleteChallenge);

    // Méthodes et store zustand badges
    const badges = useBadgeStore((state) => state.badges)
    const fetchBadges = useBadgeStore((state) => state.fetchAllBadges);
    const addBadge = useBadgeStore((state) => state.addBadge);
    const uploadImgBadge = useBadgeStore((state) => state.uploadBadgeImage);
    const updateBadge = useBadgeStore((state) => state.updateBadge);
    const getUrlBadge = useBadgeStore((state) => state.getUrlBadge);
    const deleteBadge = useBadgeStore((state) => state.deleteBadge)

    /**
     * Permet de reset les états lorsqu'un formulaire de création n'a pas été fait, évite les états fantôme
     */
    const resetFormStates = () => {
        setTitle("");
        setDescription("");
        setStartDate("");
        setEndDate("");
        setObjective("");
        setBadgeName("");
        setBadgeImage(null);
        setBadgePreview(null);
        setBadgeToUpdate(null);
        setChallengeToUpdate(null);
    };

    /**
     * Pré remplis le formulaire lorsque l'on souhaite faire une modification
     *
     * @param challenge le défi à afficher
     */
    const openUpdateDialogUpdate = async (challenge: ChallengeAdmin) => {
        setChallengeToUpdate(challenge)

        setTitle(challenge.name)
        setDescription(challenge.description)
        setObjective(String(challenge.objective))
        setStartDate(new Date(challenge.startDateTime).toISOString().split("T")[0])
        setEndDate(new Date(challenge.endDateTime).toISOString().split("T")[0])

        if (challenge.badge) {
            setBadgeToUpdate(challenge.badge)
            setBadgeName(challenge.badge.name)
            if (challenge.badge.avatar_badge) {
                console.log(challenge.badge.avatar_badge)
                const url = await getUrlBadge(challenge.badge.avatar_badge)

                setBadgePreview(url)
            } else {
                setBadgePreview(null)
            }
        } else {
            setBadgeToUpdate(null)
            setBadgeName("")
            setBadgePreview(null)
        }

        setIsUpdateDialogOpen(true)
    }

    /**
     * Méthode qui va permettre de reset les états des formulaire
     */
    const closeCreateDialog = () => {
        setIsCreateDialogOpen(false)
        resetFormStates()
    }

    /**
     * Récupère tous les défis globaux et les urls des badges
     */
    useEffect(() => {
        const loadData = async () => {
            await fetchBadges(); // attend que les badges soient dans le store
            const challengesFetched = await fetchAllChallenges();

            if (!challengesFetched) return;

            const urls: { [idBadge: number]: string } = {};
            for (const challenge of challengesFetched) {
                if (challenge.badge?.avatar_badge) {
                    urls[challenge.badge.idBadge] = await getUrlBadge(challenge.badge.avatar_badge) || "";
                }
            }

            setBadgeUrls(urls);
        };

        loadData();
    }, [fetchAllChallenges, fetchBadges, getUrlBadge]);


    /**
     * Gestion d'évènement pour la création d'un nouveau défi
     */
    const handleCreateChallengeAsync = async () => {
        // ================= VALIDATIONS =================
        if (!title || !description || !startDate || !endDate || !objective) {
            toast.error("Veuillez remplir tous les champs !");
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const objNumber = Number(objective);

        if (end < start || isNaN(objNumber) || objNumber < 0) {
            toast.error("Données invalides");
            return;
        }

        if ((badgeName && !badgeImage) || (!badgeName && badgeImage)) {
            toast.error("Le badge doit contenir un nom ET une image si vous souhaitez en créér un !");
            return;
        }

        // ================= CRÉATION DU DÉFI =================
        const newChallenge: ChallengeAdmin = {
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
            const createdChallenge = await addChallenge(newChallenge);

            if (!createdChallenge) {
                toast.error("Erreur lors de la création du défi");
                return;
            }

            // IMPORTANT : récupérer l'id du défi créé
            const challengeId = createdChallenge.idChallenge;
            console.log(challengeId)

            // ================= CRÉATION DU BADGE (OPTIONNEL) =================
            if (badgeName && badgeImage && challengeId) {
                const badge: Badge = {
                    idBadge: 0,
                    name: badgeName,
                    description: "Description du challenge associé :" + description,
                    idChallenge: challengeId,
                    badgeDate: new Date(),
                    avatar_badge: "",
                };

                const badgeCreated = await addBadge(badge);

                if (!badgeCreated) {
                    console.log("Le défi a été créé mais pas le badge");
                    return;
                }

                if (!badgeCreated) {
                    toast.error("Impossible de récupérer le badge créé");
                    return;
                }

                // ================= UPLOAD IMAGE =================
                const success = await uploadImgBadge(badgeCreated, badgeImage);
                if (!success) {
                    console.log("l'image du badge n'a pas été upload !")
                }
            }

            toast.success("Défi créé avec succès 🎉");
            closeCreateDialog();

        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de la création du défi");
        }
    };


    /**
     * Permet de mettre à jour un défi
     */
    const handleUpdateChallengeAsync = async () => {
        if (!challengeToUpdate) return

        if (!title || !description || !startDate || !endDate || !objective) {
            toast.error("Veuillez remplir tous les champs !")
            return
        }

        // Vérifie que si l'utilisateur veut créer ou modifier un badge, il fournit les deux champs
        if ((badgeName && !badgeImage) || (!badgeName && badgeImage)) {
            toast.error("Le badge doit contenir un nom ET une image si vous souhaitez en créer un !");
            return;
        }


        const start = new Date(startDate)
        const end = new Date(endDate)
        const objNumber = Number(objective)

        if (end < start || isNaN(objNumber) || objNumber < 0) {
            toast.error("Données invalides")
            return
        }

        const updatedChallenge: ChallengeAdmin = {
            ...challengeToUpdate,
            name: title,
            description,
            startDateTime: start,
            endDateTime: end,
            objective: objNumber,
            updatedAt: new Date(),
        }

        if (badgeName) {
            let updatedBadge: Badge;

            if (badgeToUpdate) {
                // Mise à jour du badge existant
                updatedBadge = {
                    ...badgeToUpdate,
                    name: badgeName,
                    description: "Description du challenge associé : " + description,
                    badgeDate: new Date(),
                };

                const successBadge = await updateBadge(badgeToUpdate.idBadge, updatedBadge);
                if (!successBadge) {
                    toast.error("Erreur lors de la mise à jour du badge");
                }

                if (badgeImage) {
                    await uploadImgBadge(updatedBadge, badgeImage);
                    const updatedUrl = await getUrlBadge(updatedBadge.avatar_badge);
                    setBadgeUrls(prev => ({ ...prev, [updatedBadge.idBadge]: updatedUrl }));
                    setBadgePreview(updatedUrl);
                }

            } else {
                // Création d’un nouveau badge
                updatedBadge = {
                    idBadge: 0,
                    name: badgeName,
                    description: "Description du challenge associé : " + description,
                    idChallenge: challengeToUpdate.idChallenge,
                    badgeDate: new Date(),
                    avatar_badge: "",
                };

                const badgeCreated = await addBadge(updatedBadge);
                if (!badgeCreated) {
                    toast.error("Erreur lors de la création du badge");
                } else {
                    // Mise à jour du state pour que React affiche le badge
                    setBadgeToUpdate(badgeCreated);

                    if (badgeImage) {
                        await uploadImgBadge(badgeCreated, badgeImage);
                        const updatedUrl = await getUrlBadge(badgeCreated.avatar_badge);
                        setBadgeUrls(prev => ({ ...prev, [badgeCreated.idBadge]: updatedUrl }));
                        setBadgePreview(updatedUrl);
                    }
                }
            }
        }

        const success = await updateChallenge(challengeToUpdate.idChallenge, updatedChallenge)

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

        try {
            // Supprimer le badge associé si il existe
            if (challengeToDelete.badge) {
                const successBadge = await deleteBadge(challengeToDelete.badge.idBadge);
                if (!successBadge) {
                    toast.error("Erreur lors de la suppression du badge associé !");
                    return;
                }
            }

            // Supprimer le défi
            const successChallenge = await deleteChallenge(challengeToDelete.idChallenge);
            if (successChallenge) {
                toast.success("Défi et badge supprimés avec succès !");
            } else {
                toast.error("Erreur lors de la suppression du défi !");
            }

        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de la suppression du défi et/ou du badge !");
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
                            <div className="text-2xl font-bold">{badges.length}</div>
                        </CardContent>
                    </Card>

                </div>

                {/* Liste des défis */}
                <div className="space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                        Liste des défis créés
                    </h2>

                    <div className="grid grid-cols-1 gap-6">
                        {isLoading ? (
                            <ChallengeSkeleton count={3}/>
                        ) : challenges.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 text-lg">
                                Aucun défi disponible.
                            </div>
                        ) : (
                            challenges.map((challenge) => (
                                <Card key={challenge.idChallenge} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div className="flex gap-4 w-full">
                                                <div className="flex flex-col w-full">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <CardTitle
                                                            className="text-xl md:text-2xl font-semibold text-slate-900">
                                                            {challenge.name ?? "Défi sans nom"}
                                                        </CardTitle>

                                                        {challenge.isActive ? (
                                                            <span className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 font-medium">
                                                                Actif
                                                            </span>
                                                        ) : (
                                                            <span className="px-3 py-1 rounded-full text-sm bg-slate-200 text-slate-700 font-medium">
                                                                Inactif
                                                            </span>
                                                        )}
                                                    </div>

                                                    <CardDescription
                                                        className="text-base md:text-lg text-slate-700 leading-relaxed break-words">
                                                        {challenge.description ?? "Aucune description"}
                                                    </CardDescription>
                                                </div>
                                            </div>

                                            <div className="flex gap-3 ml-4">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="bg-white hover:bg-gray-200"
                                                    onClick={() => openUpdateDialogUpdate(challenge)}
                                                >
                                                    <Pencil className="h-5 w-5"/>
                                                </Button>

                                                <Button
                                                    variant="destructive"
                                                    size="icon"
                                                    onClick={() => setChallengeToDelete(challenge)}
                                                >
                                                    <Trash2 className="h-5 w-5"/>
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>

                                    <CardContent>
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-base">
                                            <div className="flex items-center gap-3">
                                                <Calendar className="h-5 w-5 text-slate-500"/>
                                                <span>
                                                    <strong>Du</strong> {new Date(challenge.startDateTime).toLocaleDateString()}{" "}
                                                    <strong>au</strong> {new Date(challenge.endDateTime).toLocaleDateString()}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Award className="h-5 w-5 text-slate-500"/>
                                                <span>
                                                    <strong>Objectif CO2 :</strong> {challenge.objective}%
                                                </span>
                                            </div>
                                        </div>

                                        {/* Section Badge */}
                                        {challenge.badge && (
                                            <div className="mt-6">
                                                <h3 className="text-base md:text-lg font-semibold text-slate-800 mb-3 flex items-center gap-2">
                                                    <Target className="h-5 w-5 text-blue-600"/> Badge
                                                </h3>

                                                <div
                                                    className="p-4 bg-slate-50 rounded-lg border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
                                                    {/* Cercle avec l'image */}
                                                    <div
                                                        className="flex-shrink-0 h-16 w-16 rounded-full overflow-hidden border border-slate-300 bg-white flex items-center justify-center">
                                                        <img
                                                            src={badgeUrls[challenge.badge.idBadge] || challenge.badge.avatar_badge || ""}
                                                            alt={challenge.badge.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>

                                                    {/* Informations du badge */}
                                                    <div className="flex flex-col">
                                                        <span className="text-base md:text-lg font-semibold text-slate-900">
                                                          {challenge.badge.name}
                                                        </span>
                                                        {challenge.badge.description && (
                                                            <span className="text-sm md:text-base text-slate-600 mt-1">
                                                                {challenge.badge.description}
                                                            </span>
                                                        )}
                                                        {challenge.badge.badgeDate && (
                                                            <span className="text-xs md:text-sm text-slate-500 mt-0.5">
                                                                Créé le {new Date(challenge.badge.badgeDate).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                {/* Création d'un défi*/}
                <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
                        if (!open) resetFormStates();
                        setIsCreateDialogOpen(open);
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
                                    <h3 className="font-semibold text-slate-800">Badge associé au défi (facultatif)</h3>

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
                                            <img src={badgePreview} alt="Prévisualisation badge"
                                                 className="h-16 w-16 object-cover rounded-md border"/>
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
                <Dialog open={isUpdateDialogOpen} onOpenChange={(open) => {
                        if (!open) resetFormStates();
                        setIsUpdateDialogOpen(open);
                    }}
                >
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
                        {/* Badge */}
                        <div className="border rounded-lg p-4 space-y-4 mt-4">
                            <h3 className="font-semibold text-slate-800">Badge associé au défi</h3>

                            <div className="space-y-2">
                                <Label>Nom du badge</Label>
                                <Input placeholder="Ex : Champion du climat" value={badgeName}
                                       onChange={e => setBadgeName(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Image du badge</Label>
                                <Input type="file" accept="image/*" onChange={handleBadgeImageChange}/>
                            </div>
                            {badgePreview && (
                                <div className="flex items-center gap-4 mt-2">
                                    <img src={badgePreview} alt="Prévisualisation badge"
                                         className="h-16 w-16 object-cover rounded-md border"/>
                                    <span className="text-sm text-slate-600">
                                            Aperçu du badge
                                        </span>
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={() => {
                                setIsUpdateDialogOpen(false)
                                setChallengeToUpdate(null)
                                resetFormStates()
                            }}
                            >
                                Annuler
                            </Button>
                            <Button className="bg-green-600 hover:bg-green-700" onClick={handleUpdateChallengeAsync}>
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


