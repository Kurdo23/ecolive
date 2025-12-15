import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useChallengesStore } from "@/store/useChallengesStore";
import { useUserId } from "@/hooks/useAuth";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import ChallengeStatusBadge from "@/components/challenges/ChallengeStatusBadge";
import ChallengeValidationButton from "@/components/challenges/ChallengeValidationButton";
import ChallengeParticipantsList from "@/components/challenges/ChallengeParticipantsList";
import ChallengeLeaderboard from "@/components/challenges/ChallengeLeaderboard";
import { Loader2, Trophy, Users, Target, Calendar, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function ChallengeDetailPage() {
    const { idChallenge } = useParams<{ idChallenge: string }>();
    const navigate = useNavigate();
    const userId = useUserId();
    const [isDeleting, setIsDeleting] = useState(false);

    const {
        currentChallenge,
        leaderboard,
        fetchChallengeById,
        fetchLeaderboard,
        validateChallenge,
        deleteChallenge,
        isLoadingDetails,
        isLoadingLeaderboard,
    } = useChallengesStore();

    // Charger le défi et le leaderboard au montage
    useEffect(() => {
        if (idChallenge) {
            fetchChallengeById(Number(idChallenge));
        }
    }, [idChallenge, fetchChallengeById]);

    useEffect(() => {
        if (currentChallenge) {
            fetchLeaderboard(currentChallenge.idGroup);
        }
    }, [currentChallenge, fetchLeaderboard]);

    const handleValidate = async () => {
        if (!idChallenge) return;

        try {
            await validateChallenge(Number(idChallenge));
            toast.success("Défi validé avec succès !");
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async () => {
        if (!idChallenge) return;

        setIsDeleting(true);
        try {
            await deleteChallenge(Number(idChallenge));
            toast.success("Défi supprimé avec succès.");
            navigate(`/groups/${currentChallenge?.idGroup}`);
        } catch (error) {
            console.error(error);
            setIsDeleting(false);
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
            <div className="max-w-4xl mx-auto">
                <Card>
                    <CardContent className="p-8 text-center">
                        <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">
                            Défi introuvable.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // TODO: Vérifier si l'utilisateur est modérateur du groupe
    // Pour l'instant, on affiche toujours les actions admin
    const isAdmin = true;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* En-tête du défi */}
            <Card className="border-2 border-gray-200 shadow-lg">
                <CardHeader className="space-y-4">
                    {/* Titre + Badge de statut */}
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3 flex-1">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#112A46] text-white">
                                <Trophy className="w-6 h-6" />
                            </div>
                            <div>
                                <CardTitle className="text-2xl text-[#112A46]">
                                    {currentChallenge.name}
                                </CardTitle>
                            </div>
                        </div>
                        <ChallengeStatusBadge status={currentChallenge.status} />
                    </div>

                    {/* Badges d'info */}
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="text-sm">
                            <Target className="w-3 h-3 mr-1" />
                            Objectif : -{currentChallenge.objective}% CO2
                        </Badge>
                        <Badge variant="outline" className="text-sm">
                            <Calendar className="w-3 h-3 mr-1" />
                            {new Date(currentChallenge.startDateTime).toLocaleDateString('fr-FR')}
                            {' → '}
                            {new Date(currentChallenge.endDateTime).toLocaleDateString('fr-FR')}
                        </Badge>
                        {currentChallenge.daysRemaining !== null && currentChallenge.status === 'active' && (
                            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                {currentChallenge.daysRemaining} jour(s) restant(s)
                            </Badge>
                        )}
                    </div>

                    {/* Description */}
                    {currentChallenge.description && (
                        <p className="text-sm text-gray-600 leading-relaxed">
                            {currentChallenge.description}
                        </p>
                    )}
                </CardHeader>

                <CardContent className="space-y-6">
                    {/* Statistiques globales */}
                    <div className="space-y-3 p-4 rounded-lg bg-gray-50 border border-gray-200">
                        <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-[#112A46]" />
                            <h3 className="text-sm font-semibold text-[#112A46]">
                                Progression collective
                            </h3>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">
                                    {currentChallenge.totalValidated}/{currentChallenge.totalParticipants} membres ont validé
                                </span>
                                <span className="font-semibold text-[#112A46]">
                                    {currentChallenge.validationRate}%
                                </span>
                            </div>
                            <Progress value={currentChallenge.validationRate} className="h-2" />
                        </div>
                    </div>

                    {/* Bouton de validation + actions admin */}
                    <div className="flex flex-wrap gap-3">
                        <ChallengeValidationButton
                            challenge={currentChallenge}
                            onValidate={handleValidate}
                        />

                        {isAdmin && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={() => navigate(`/challenges/${idChallenge}/edit`)}
                                    className="ml-auto"
                                >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Modifier
                                </Button>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="outline" className="border-red-300 text-red-600 hover:bg-red-50">
                                            <Trash2 className="w-4 h-4 mr-2" />
                                            Supprimer
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Supprimer ce défi ?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                {currentChallenge.status === 'active' && (
                                                    <>
                                                        <strong className="text-yellow-600">Attention !</strong> Ce défi est en cours.{' '}
                                                        {currentChallenge.totalParticipants} membre(s) y participent.
                                                        <br /><br />
                                                    </>
                                                )}
                                                Le défi sera masqué mais les données historiques seront conservées.
                                                Cette action est irréversible.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700"
                                                onClick={handleDelete}
                                                disabled={isDeleting}
                                            >
                                                {isDeleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                Oui, supprimer
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Onglets : Participants et Classement */}
            <Tabs defaultValue="participants" className="w-full">
                <TabsList className="bg-white/80 border border-gray-200">
                    <TabsTrigger
                        value="participants"
                        className="data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                    >
                        <Users className="w-4 h-4 mr-2" />
                        Participants ({currentChallenge.totalParticipants})
                    </TabsTrigger>
                    <TabsTrigger
                        value="leaderboard"
                        className="data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                    >
                        <Trophy className="w-4 h-4 mr-2" />
                        Classement
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="participants" className="mt-4">
                    <Card className="border-2 border-gray-200">
                        <CardContent className="p-4">
                            {/* TODO: Récupérer la liste des participants depuis l'API */}
                            {/* Pour l'instant, affichage vide */}
                            <ChallengeParticipantsList participants={[]} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="leaderboard" className="mt-4">
                    <Card className="border-2 border-gray-200">
                        <CardContent className="p-4">
                            {isLoadingLeaderboard ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="w-6 h-6 animate-spin text-[#112A46]" />
                                </div>
                            ) : (
                                <ChallengeLeaderboard
                                    leaderboard={leaderboard}
                                    currentUserId={userId || ""}
                                />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
