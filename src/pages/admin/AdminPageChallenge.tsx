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
    const [isActionLoading, setIsActionLoading] = useState(false);

    // Récupérer les états des doonnées des défis et badges
    const [objective, setObjective] = useState("")
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [badgeName, setBadgeName] = useState("")
    const [badgeImage, setBadgeImage] = useState<File | null>(null)
    const [badgeDescription, setBadgeDescription] = useState("");
    const [badgePreview, setBadgePreview] = useState<string | null>(null)
    const [badgeToUpdate, setBadgeToUpdate] = useState<Badge | null>(null)
    const [badgeUrls, setBadgeUrls] = useState<{ [idBadge: number]: string | null }>({});
    const [experience, setExperience] = useState<number | "">("");

    // State pour la recherche
    const [searchQuery, setSearchQuery] = useState("");
    const [filterBadge, setFilterBadge] = useState<"all" | "withBadge" | "withoutBadge">("all");
    const [filterDate, setFilterDate] = useState<"all" | "newest" | "oldest">("all");
    const [filterStatus, setFilterStatus] = useState<"all" | "active" | "inactive">("all");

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
    const uploadBadgeImage = useBadgeStore((state) => state.uploadBadgeImage);
    const updateBadge = useBadgeStore((state) => state.updateBadge);
    const getUrlBadge = useBadgeStore((state) => state.getUrlBadge);
    const deleteBadge = useBadgeStore((state) => state.deleteBadge)

    // Permet de filtrer une recherche
    const filteredChallenges = challenges
        .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .filter(c =>
            filterBadge === "all" ||
            (filterBadge === "withBadge" && c.badge) ||
            (filterBadge === "withoutBadge" && !c.badge)
        )
        .filter(c =>
            filterStatus === "all" ||
            (filterStatus === "active" && c.isActive) ||
            (filterStatus === "inactive" && !c.isActive)
        )
        .sort((a, b) => {
            if (filterDate === "all") return 0;
            if (filterDate === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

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
        setBadgeDescription("");
        setExperience("");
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
    const openUpdateDialog = async (challenge: ChallengeAdmin) => {
        // Set les états données du défi pour la modification
        setChallengeToUpdate(challenge)
        setTitle(challenge.name)
        setDescription(challenge.description)
        setObjective(String(challenge.objective))
        setStartDate(new Date(challenge.startDateTime).toISOString().split("T")[0])
        setEndDate(new Date(challenge.endDateTime).toISOString().split("T")[0])

        /**
         * Si il y a un badge associé au défi, il faut alors gérer les états du badge également
         * Récupère, l'oobjet badge, récupère le nom et l'url du badge dans le bucket badges pour l'affichage
         */
        if (challenge.badge) {
            setBadgeToUpdate(challenge.badge)
            setBadgeName(challenge.badge.name)
            setBadgeDescription(challenge.badge.description)
            setExperience(challenge.experience ?? 0);
            const url = await getUrlBadge(challenge.badge.avatar_badge)
            setBadgePreview(url)
            // Sinon pas besoin, on crée un badge vide (important pour la gestion de l'update)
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
    const closeDialog = () => {
        setIsCreateDialogOpen(false)
        setIsUpdateDialogOpen(false)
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

        // 1. Vérifie que les données du défi ne sont pas viide
        if (!title || !description || !startDate || !endDate || !objective) {
            toast.error("Veuillez remplir tous les champs !");
            return;
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const objNumber = Number(objective);

        // 1.1 Vérifie que la date du début ne soit pas après la fin
        if (end < start || isNaN(objNumber) || objNumber < 0) {
            toast.error("Données invalides");
            return;
        }

        // 1.1 vérifie que l'exp est un nombre possitif
        const expNumber = Number(experience);
        if (isNaN(expNumber) || expNumber < 0) {
            toast.error("Les points d'expérience doivent être un nombre positif !");
            return;
        }

        /**
         * 1.2 Vérifie que si l'utilisateur souhaite créer un badge qu'il renseigne un nom et une image
         */
        const wantsBadge = badgeName || badgeDescription || badgeImage;

        if (wantsBadge && (!badgeName || !badgeDescription || !badgeImage)) {
            toast.error("Pour créer un badge, le nom, la description et l’image sont obligatoires.");
            return;
        }

        // 1.3 Création des données défi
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
            experience: expNumber
        };

        setIsActionLoading(true);

        // 2. Création du défi et potentiel badge
        try {
            // 2.1 Crée le défi en BD
            const createdChallenge = await addChallenge(newChallenge);

            if (!createdChallenge) {
                toast.error("Erreur lors de la création du défi");
                return;
            }

            // 2.2 Récupère l'id du défi créé
            const challengeId = createdChallenge.idChallenge;

            // 2.3 Si un badge dot être créé, on le crée, l'associe au défi et on le met en BD
            if (badgeName && badgeImage && challengeId) {
                const badge: Badge = {
                    idBadge: 0,
                    name: badgeName,
                    description: badgeDescription,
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

                // Ici on ajoute l'image du défi dans le bucket privé badges/<idDéfi>/<nom image>
                const success = await uploadBadgeImage(badgeCreated, badgeImage);
                if (!success) {
                    console.log("l'image du badge n'a pas été upload !")
                }

                if (badgeCreated && badgeImage) {
                    const avatarKey = await uploadBadgeImage(badgeCreated, badgeImage);
                    if (!avatarKey) {
                        console.log("l'image du badge n'a pas été upload !");
                    } else {
                        const badgeUrl = await getUrlBadge(avatarKey);
                        if (badgeUrl) {
                            setBadgeUrls(prev => ({...prev, [badgeCreated.idBadge]: badgeUrl}));
                            setBadgePreview(badgeUrl);
                        }
                    }
                }
            }
            resetFormStates()
            setIsCreateDialogOpen(false);

            toast.success("Défi créé avec succès 🎉");
            await fetchAllChallenges();

        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de la création du défi");
        } finally {
            setIsActionLoading(false);
        }
    };

    /**
     * Permet de mettre à jour un défi
     */
    const handleUpdateChallengeAsync = async () => {
        if (!challengeToUpdate) return;
        /* =========================
           1. VALIDATIONS
        ========================= */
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

        const expNumber = Number(experience);
        if (isNaN(expNumber) || expNumber < 0) {
            toast.error("Les points d'expérience doivent être un nombre positif !");
            return;
        }

        const hasExistingBadge = !!badgeToUpdate;

        /* =========================
            VALIDATION BADGE
        ========================= */
        const wantsBadge = badgeName || badgeDescription || badgeImage;

        if (wantsBadge) {
            if (!badgeName || !badgeDescription) {
                toast.error("Le nom et la description du badge sont obligatoires.");
                return;
            }

            // image requise seulement à la création
            if (!hasExistingBadge && !badgeImage) {
                toast.error("L’image du badge est obligatoire à la création.");
                return;
            }
        }

        closeDialog();
        /* =========================
           2. PREPARATION DU CHALLENGE
        ========================= */
        const updatedChallenge: ChallengeAdmin = {
            ...challengeToUpdate,
            name: title,
            description,
            startDateTime: start,
            endDateTime: end,
            objective: objNumber,
            experience: expNumber,
            updatedAt: new Date(),
        };
        setIsActionLoading(true);

        try {
            /* =========================
               3. GESTION DU BADGE
            ========================= */
            let finalBadge: Badge | null = null;

            if (hasExistingBadge && (badgeName || badgeImage)) {
                finalBadge = {
                    ...badgeToUpdate!,
                    name: badgeName || badgeToUpdate!.name,
                    description: badgeDescription,
                    badgeDate: new Date(),
                };

                const badgeUpdated = await updateBadge(finalBadge.idBadge, finalBadge);
                if (!badgeUpdated) {
                    toast.error("Erreur lors de la mise à jour du badge");
                }
            }

            if (!hasExistingBadge && badgeName && badgeImage) {
                const badgeToCreate: Badge = {
                    idBadge: 0,
                    name: badgeName,
                    description: badgeDescription,
                    idChallenge: challengeToUpdate.idChallenge,
                    badgeDate: new Date(),
                    avatar_badge: "",
                };

                finalBadge = await addBadge(badgeToCreate);

                if (!finalBadge) {
                    toast.error("Erreur lors de la création du badge");
                }
            }

            /* =========================
               4. UPLOAD IMAGE DU BADGE
            ========================= */
            if (finalBadge && badgeImage) {
                const avatarKey = await uploadBadgeImage(finalBadge, badgeImage);

                if (!avatarKey) {
                    toast.error("Erreur lors de l'upload de l'image du badge");
                } else {
                    const badgeUrl = await getUrlBadge(avatarKey);
                    if (badgeUrl) {
                        setBadgeUrls(prev => ({
                            ...prev,
                            [finalBadge!.idBadge]: badgeUrl
                        }));
                        setBadgePreview(badgeUrl);
                    }
                }
            }

            /* =========================
               5. MISE A JOUR DU CHALLENGE
            ========================= */
            const challengeUpdated = await updateChallenge(challengeToUpdate.idChallenge, updatedChallenge);

            if (!challengeUpdated) {
                toast.error("Erreur lors de la modification du défi");
                return;
            }

            /* =========================
               6. SUCCÈS FINAL
            ========================= */
            await fetchAllChallenges();
            toast.success("Défi modifié avec succès !");
            resetFormStates()
            setIsCreateDialogOpen(false);
            setChallengeToUpdate(null);

        } catch (error) {
            console.error(error);
            toast.error("Une erreur est survenue lors de la mise à jour du défi !");
        } finally {
            setIsActionLoading(false);
        }
    };


    /**
     * Handler pour l'affichage et la gestion des images d'un badge d'un défi
     */
    const handleSelectBadgeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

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

        <div className="min-h-screen bg-gray-50 p-8 rounded-xl shadow-md">
            {isActionLoading && (
                <div className="fixed inset-0 flex items-center justify-center z-[9999] bg-white/30 backdrop-blur-md">
                    <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center gap-4">
                        <svg className="animate-spin h-8 w-8 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                        </svg>
                        <span className="text-gray-700 font-medium">Traitement en cours...</span>
                    </div>
                </div>
            )}
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold text-gray-900">Gestion des défis</h1>
                        <p className="text-gray-600">Créez, modifiez et gérez les défis disponibles pour les
                            utilisateurs</p>
                    </div>

                    <Button
                        className="flex items-center gap-2 px-6 py-3 text-lg font-semibold text-white bg-green-600 rounded-xl shadow-lg hover:bg-green-700 transition"
                        onClick={() => setIsCreateDialogOpen(true)}
                    >
                        <Plus className="h-5 w-5"/> Nouveau défi
                    </Button>
                </div>

                {/* Barre de recherche et filtres */}
                <div className="flex flex-col md:flex-row md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm">
                    {/* Input de recherche */}
                    <div className="flex-1">
                        <Input
                            placeholder="Rechercher un défi..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full rounded-2xl border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        />
                    </div>

                    {/* Filtres */}
                    <div className="flex flex-col md:flex-row gap-2 md:gap-4 mt-2 md:mt-0">
                        {/* Filtre Badge */}
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-700">Badge :</span>
                            <select
                                value={filterBadge}
                                onChange={e => setFilterBadge(e.target.value as "all" | "withBadge" | "withoutBadge")}
                                className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-slate-700 shadow-sm hover:shadow-md transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-400"
                            >
                                <option value="all">Tous</option>
                                <option value="withBadge">Avec badge</option>
                                <option value="withoutBadge">Sans badge</option>
                            </select>
                        </div>

                        {/* Filtre Date */}
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-700">Date :</span>
                            <select
                                value={filterDate}
                                onChange={e => setFilterDate(e.target.value as "all" | "newest" | "oldest")}
                                className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-slate-700 shadow-sm hover:shadow-md transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-400"
                            >
                                <option value="all">Toutes</option>
                                <option value="newest">Les plus récentes</option>
                                <option value="oldest">Les plus anciennes</option>
                            </select>
                        </div>

                        {/* Filtre Statut */}
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-700">Statut :</span>
                            <select
                                value={filterStatus}
                                onChange={e => setFilterStatus(e.target.value as "all" | "active" | "inactive")}
                                className="rounded-2xl border border-gray-300 bg-white px-4 py-2 text-slate-700 shadow-sm hover:shadow-md transition duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-400"
                            >
                                <option value="all">Tous</option>
                                <option value="active">Actifs</option>
                                <option value="inactive">Inactifs</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="flex justify-between items-center pb-2">
                            <CardTitle className="text-sm font-medium">Défis créés</CardTitle>
                            <Trophy className="h-4 w-4 text-green-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{challenges.length}</div>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="flex justify-between items-center pb-2">
                            <CardTitle className="text-sm font-medium">Badges créés</CardTitle>
                            <Target className="h-4 w-4 text-blue-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{badges.length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Liste des défis */}
                <div className="space-y-6">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Liste des défis créés</h2>
                    <div className="grid grid-cols-1 gap-6">
                        {isLoading ? (
                            <ChallengeSkeleton count={3}/>
                        ) : filteredChallenges.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 text-lg">Aucun défi disponible.</div>
                        ) : (
                            filteredChallenges.map((challenge) => (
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
                                                            <span
                                                                className="px-3 py-1 rounded-full text-sm bg-green-100 text-green-800 font-medium">
                                                                Actif
                                                            </span>
                                                        ) : (
                                                            <span
                                                                className="px-3 py-1 rounded-full text-sm bg-slate-200 text-slate-700 font-medium">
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
                                                    onClick={() => openUpdateDialog(challenge)}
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
                                            <div className="flex items-center gap-3">
                                                <Award className="h-5 w-5 text-yellow-500"/>
                                                <span><strong>XP :</strong> {challenge.experience}</span>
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
                                        <span
                                            className="text-base md:text-lg font-semibold text-slate-900">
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
                <Dialog
                    open={isCreateDialogOpen}
                    onOpenChange={(open) => {
                        if (!open) resetFormStates()
                        setIsCreateDialogOpen(open)
                    }}
                >
                    <DialogContent className="max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-xl">
                        <DialogHeader className="pb-4 border-b border-slate-200">
                            <DialogTitle className="text-2xl font-bold text-slate-900">
                                Créer un nouveau défi
                            </DialogTitle>
                            <DialogDescription className="text-slate-500">
                                Renseignez les informations du défi.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-5 py-4">
                            {/* Titre */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Titre du défi</Label>
                                <Input
                                    placeholder="Ex : Transport vert"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Description</Label>
                                <Textarea
                                    placeholder="Décrivez le défi..."
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-medium">Date de début</Label>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-medium">Date de fin</Label>
                                    <Input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>

                            {/* XP */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Points d’expérience</Label>
                                <Input
                                    type="number"
                                    placeholder="Ex : 50"
                                    value={experience}
                                    onChange={(e) =>
                                        setExperience(e.target.value === "" ? "" : Number(e.target.value))
                                    }
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Objectif */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">
                                    Objectif de réduction CO₂ (%)
                                </Label>
                                <Input
                                    type="number"
                                    placeholder="Ex : 5"
                                    value={objective}
                                    onChange={(e) => setObjective(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* BADGE */}
                            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-4">
                                <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                                    <Target className="h-5 w-5 text-blue-600" />
                                    Badge associé (facultatif)
                                </h3>

                                <div className="space-y-2">
                                    <Label>Nom du badge</Label>
                                    <Input
                                        value={badgeName}
                                        onChange={(e) => setBadgeName(e.target.value)}
                                        className="bg-white border-slate-300"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Description du badge</Label>
                                    <Textarea rows={2} value={badgeDescription} onChange={(e) => setBadgeDescription(e.target.value)} className="bg-white border-slate-300"/>
                                </div>

                                <div className="flex items-center gap-4">
                                    <Button variant="outline" className="bg-white"
                                            onClick={() =>
                                                document.getElementById("badgeFileInputCreate")?.click()
                                            }>
                                        Choisir une image
                                    </Button>

                                    {badgePreview && (
                                        <img src={badgePreview} className="h-16 w-16 rounded-xl object-cover border shadow-sm"/>
                                    )}
                                </div>

                                <input id="badgeFileInputCreate" type="file" className="hidden" accept="image/*" onChange={handleSelectBadgeImage}/>
                            </div>
                        </div>

                        <DialogFooter className="pt-4 border-t border-slate-200">
                            <Button variant="outline" className="bg-white border-slate-300" onClick={closeDialog}>
                                Annuler
                            </Button>
                            <Button
                                className="bg-emerald-600 hover:bg-emerald-700 shadow-md"
                                onClick={handleCreateChallengeAsync}
                            >
                                Créer le défi
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Modification d'un défi*/}
                <Dialog
                    open={isUpdateDialogOpen}
                    onOpenChange={(open) => {
                        if (!open) resetFormStates()
                        setIsUpdateDialogOpen(open)
                    }}
                >
                    <DialogContent className="max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-xl">
                        {/* HEADER */}
                        <DialogHeader className="pb-4 border-b border-slate-200">
                            <DialogTitle className="text-2xl font-bold text-slate-900">
                                Modifier le défi
                            </DialogTitle>
                            <DialogDescription className="text-slate-500">
                                Modifiez les informations du défi sélectionné.
                            </DialogDescription>
                        </DialogHeader>

                        {/* FORMULAIRE */}
                        <div className="space-y-5 py-4">
                            {/* Titre */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Titre du défi</Label>
                                <Input
                                    placeholder="Ex : Transport vert"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Description</Label>
                                <Textarea
                                    placeholder="Décrivez le défi..."
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Dates */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-medium">Date de début</Label>
                                    <Input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-slate-700 font-medium">Date de fin</Label>
                                    <Input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                    />
                                </div>
                            </div>

                            {/* XP */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">Points d’expérience</Label>
                                <Input
                                    type="number"
                                    placeholder="Ex : 50"
                                    value={experience}
                                    onChange={(e) =>
                                        setExperience(e.target.value === "" ? "" : Number(e.target.value))
                                    }
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* Objectif */}
                            <div className="space-y-2">
                                <Label className="text-slate-700 font-medium">
                                    Objectif de réduction CO₂ (%)
                                </Label>
                                <Input
                                    type="number"
                                    placeholder="Ex : 5"
                                    value={objective}
                                    onChange={(e) => setObjective(e.target.value)}
                                    className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
                                />
                            </div>

                            {/* BADGE */}
                            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-4">
                                <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                                    <Target className="h-5 w-5 text-blue-600" />
                                    Badge associé au défi
                                </h3>

                                <div className="space-y-2">
                                    <Label>Nom du badge</Label>
                                    <Input
                                        placeholder="Ex : Champion du climat"
                                        value={badgeName}
                                        onChange={(e) => setBadgeName(e.target.value)}
                                        className="bg-white border-slate-300"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Description du badge</Label>
                                    <Textarea
                                        placeholder="Décrivez le badge..."
                                        rows={2}
                                        value={badgeDescription}
                                        onChange={(e) => setBadgeDescription(e.target.value)}
                                        className="bg-white border-slate-300"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Image du badge</Label>
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="outline"
                                            className="bg-white"
                                            onClick={() =>
                                                document.getElementById("badgeFileInputUpdate")?.click()
                                            }
                                        >
                                            {badgePreview ? "Changer l’image" : "Choisir une image"}
                                        </Button>

                                        {badgePreview && (
                                            <div className="relative">
                                                <img
                                                    src={badgePreview}
                                                    alt="Prévisualisation badge"
                                                    className="h-16 w-16 object-cover rounded-xl border border-slate-300 shadow-sm"
                                                />
                                                <Button
                                                    size="icon"
                                                    variant="destructive"
                                                    className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                                                    onClick={async () => {
                                                        setBadgeImage(null)
                                                        setBadgePreview(null)
                                                        setBadgeName("")
                                                        setBadgeDescription("")
                                                        if (badgeToUpdate) {
                                                            await deleteBadge(badgeToUpdate.idBadge)
                                                            setBadgeToUpdate(null)
                                                        }
                                                    }}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    <input
                                        id="badgeFileInputUpdate"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleSelectBadgeImage}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* FOOTER */}
                        <DialogFooter className="pt-4 border-t border-slate-200">
                            <Button
                                variant="outline"
                                className="bg-white border-slate-300 text-slate-700 hover:bg-slate-100"
                                onClick={() => {
                                    setIsUpdateDialogOpen(false)
                                    setChallengeToUpdate(null)
                                    resetFormStates()
                                }}
                            >
                                Annuler
                            </Button>

                            <Button
                                className="bg-emerald-600 hover:bg-emerald-700 shadow-md"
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
                            <Button variant="outline" className="bg-white" onClick={() => setChallengeToDelete(null)}>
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


