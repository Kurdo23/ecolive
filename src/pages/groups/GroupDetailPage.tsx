import { useMemo, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useGroupsStore } from "@/store/useGroupsStore";
import { useModerationStore } from "@/store/useModerationStore";
import { useChallengesStore } from "@/store/useChallengesStore";
import { JoinButton } from "@/components/groups/JoinButton";
import { InviteMembersTab } from "@/components/groups/InviteMembersTab";
import ChallengeCard from "@/components/challenges/ChallengeCard";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useUserId } from "@/hooks/useAuth.ts";
import type { MembershipStatus } from "@/domain/types/MembershipStatus.ts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
    AlertDialog,
    AlertDialogTrigger,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";

import {
    Users,
    Globe2,
    Lock,
    ShieldCheck,
    Trophy,
    LogOut,
    ShieldCheck as ShieldIcon,
    UserCheck,
    UserX,
    UserPlus,
} from "lucide-react";
import { getGroupLogoUrl } from "@/api/groups";

export default function GroupDetailPage() {
    const { id } = useParams();
    const idGroup = id ? Number(id) : undefined;
    const { currentGroup, isLoadingDetails, detailsError, isLoadingAction, fetchGroupById, leaveGroup } = useGroupsStore();
    const { pendingRequests, isLoadingRequests, isLoadingAction: moderating, fetchPendingRequests, approveMember, rejectMember, kickMember, toggleModerator } = useModerationStore();
    const { challenges, isLoadingList: isLoadingChallenges, fetchChallenges, validateChallenge, currentFilter, setFilter } = useChallengesStore();
    const currentUserId = useUserId() ?? "";
    const navigate = useNavigate();
    const [selectedNewModerator, setSelectedNewModerator] = useState<string | null>(null);
    const [groupLogoUrl, setGroupLogoUrl] = useState<string | null>(null);

    // Charger les détails du groupe au montage
    useEffect(() => {
        if (idGroup) {
            fetchGroupById(idGroup);
        }
    }, [idGroup, fetchGroupById]);

    // Charger les défis du groupe
    useEffect(() => {
        if (idGroup) {
            fetchChallenges(idGroup);
        }
    }, [idGroup, fetchChallenges]);

    // Charger les demandes en attente si admin
    useEffect(() => {
        if (idGroup && currentGroup) {
            const members = currentGroup.members;
            const current = members.find((m) => m.idUser === currentUserId);
            if (current?.isModerator) {
                fetchPendingRequests(idGroup);
            }
        }
    }, [idGroup, currentGroup, currentUserId, fetchPendingRequests]);

    // Charger le logo du groupe
    useEffect(() => {
        const loadGroupLogo = async () => {
            if (currentGroup?.logo) {
                const url = await getGroupLogoUrl(currentGroup.logo);
                setGroupLogoUrl(url);
            } else {
                setGroupLogoUrl(null);
            }
        };
        loadGroupLogo();
    }, [currentGroup?.logo]);

    const handleLeaveGroup = async (newModeratorId?: string) => {
        if (!idGroup) return;

        try {
            await leaveGroup(idGroup, newModeratorId);

            // Navigate avec un état pour afficher le toast sur la page suivante
            navigate("/groups", {
                replace: true,
                state: { leftGroup: true }
            });
        } catch (err) {
            const message =
                err instanceof Error ? err.message : "Une erreur est survenue.";

            toast.error(message);
            console.error(err);
        }
    };

    const handleApproveRequest = async (userId: string) => {
        if (!idGroup) return;

        try {
            await approveMember(idGroup, userId);
            toast.success("Demande approuvée avec succès");
            fetchGroupById(idGroup); // Rafraîchir la liste des membres
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur lors de l'approbation";
            toast.error(message);
        }
    };

    const handleRejectRequest = async (userId: string) => {
        if (!idGroup) return;

        try {
            await rejectMember(idGroup, userId);
            toast.success("Demande rejetée");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur lors du rejet";
            toast.error(message);
        }
    };

    const handleKickMember = async (userId: string, userName: string) => {
        if (!idGroup) return;

        try {
            await kickMember(idGroup, userId);
            toast.success(`${userName} a été retiré du groupe`);
            fetchGroupById(idGroup);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur lors de l'expulsion";
            toast.error(message);
        }
    };

    const handleToggleModerator = async (
        userId: string,
        userName: string,
        currentIsModerator: boolean
    ) => {
        if (!idGroup) return;

        try {
            await toggleModerator(idGroup, userId, !currentIsModerator);
            const action = !currentIsModerator ? "promu modérateur" : "rétrogradé";
            toast.success(`${userName} a été ${action}`);
            fetchGroupById(idGroup);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur lors du changement de rôle";
            toast.error(message);
        }
    };

    const handleValidateChallenge = async (idChallenge: number) => {
        try {
            await validateChallenge(idChallenge);
            if (idGroup) {
                await fetchChallenges(idGroup);
            }
            toast.success("Défi validé avec succès !");
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erreur lors de la validation";
            toast.error(message);
            console.error(err);
        }
    };

    const membership = useMemo(() => {
        if (!currentGroup || !currentUserId) {
            return {
                status: "none" as MembershipStatus,
                isAdmin: false,
                hasOtherAdmin: false,
            };
        }

        const members = currentGroup.members;
        const current = members.find((m) => m.idUser === currentUserId);

        if (!current) {
            return {
                status: "none" as MembershipStatus,
                isAdmin: false,
                hasOtherAdmin: false,
            };
        }

        const isAdmin = current.isModerator === true;
        const otherAdmins = members.filter(
            (m) => m.idUser !== currentUserId && m.isModerator === true,
        );

        return {
            status: "member" as MembershipStatus,
            isAdmin,
            hasOtherAdmin: otherAdmins.length > 0,
        };
    }, [currentGroup, currentUserId]);

    const { status, isAdmin, hasOtherAdmin } = membership;
    const [overrideStatus, setOverrideStatus] =
        useState<MembershipStatus | null>(null);
    const effectiveStatus = overrideStatus ?? status;

    if (isLoadingDetails) {
        return (
            <div className="space-y-6">
                {/* Header skeleton */}
                <Card>
                    <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-6 w-48" />
                                <div className="flex gap-2">
                                    <Skeleton className="h-5 w-20" />
                                    <Skeleton className="h-5 w-24" />
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                            <Skeleton className="h-6 w-20" />
                            <Skeleton className="h-4 w-64" />
                            <Skeleton className="h-9 w-40" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    </CardContent>
                </Card>

                {/* Tabs skeleton */}
                <div className="space-y-4">
                    <div className="flex gap-2">
                        <Skeleton className="h-10 w-32" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                    <div className="space-y-2">
                        {[...Array(3)].map((_, i) => (
                            <Card key={i} className="border-[#b8e6c2] bg-white/80">
                                <CardContent className="p-3">
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-4 w-32" />
                                            <Skeleton className="h-3 w-24" />
                                        </div>
                                        <Skeleton className="h-6 w-16" />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (detailsError || !currentGroup) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-destructive">
                    Impossible de charger cette communauté.
                </p>
            </div>
        );
    }

    const initials =
        (currentGroup.name?.[0]?.toUpperCase() ?? "C") +
        (currentGroup.name?.split(" ")[1]?.[0]?.toUpperCase() ?? "");

    const members = currentGroup.members;

    // Vérifier si on est le seul membre du groupe
    const isSoleMember = effectiveStatus === "member" && members.length === 1;

    // Dernier admin = seul admin ET il y a d'autres membres
    const isLastAdmin = effectiveStatus === "member" && isAdmin && !hasOtherAdmin && !isSoleMember;

    const canLeave = effectiveStatus === "member" && (!isAdmin || hasOtherAdmin || isSoleMember);

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <Card>
                <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    {/* Infos de base (gauche) */}
                    <div className="flex items-center gap-4">
                        <Avatar key={groupLogoUrl || 'no-logo'} className="h-14 w-14 border-2 border-gray-200">
                            {groupLogoUrl && (
                                <AvatarImage src={groupLogoUrl} alt={currentGroup.name} />
                            )}
                            <AvatarFallback className="bg-blue-50 text-[#112A46] font-semibold text-lg">
                                {initials}
                            </AvatarFallback>
                        </Avatar>

                        <div>
                            <CardTitle className="text-2xl text-[#112A46]">{currentGroup.name}</CardTitle>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <Badge variant="outline" className="flex items-center gap-1 border-gray-300 bg-white/80">
                                    {currentGroup.isPublic ? (
                                        <>
                                            <Globe2 className="w-3 h-3" />
                                            Public
                                        </>
                                    ) : (
                                        <>
                                            <Lock className="w-3 h-3" />
                                            Privé
                                        </>
                                    )}
                                </Badge>

                                {currentGroup.isCertified && (
                                    <Badge className="flex items-center gap-1 bg-amber-100 text-amber-800 border-0">
                                        <ShieldCheck className="w-3 h-3" />
                                        Certifiée
                                    </Badge>
                                )}

                                <Badge variant="secondary" className="flex items-center gap-1 bg-[#112A46]/10 text-[#112A46] border-0">
                                    <Users className="w-3 h-3" />
                                    {members.length} membre{members.length > 1 ? "s" : ""}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    {/* Statut + actions (droite) */}
                    <div className="flex flex-col items-end gap-3">
                        {/* Statut visuel */}
                        <div className="flex items-center gap-2">
                            {effectiveStatus === "member" && isAdmin && (
                                <Badge className="flex items-center gap-1 bg-[#112A46] text-white shadow-sm">
                                    <ShieldIcon className="w-3 h-3" />
                                    Admin
                                </Badge>
                            )}

                            {effectiveStatus === "member" && !isAdmin && (
                                <Badge className="flex items-center gap-1 bg-blue-100 text-blue-800 border-0">
                                    <UserCheck className="w-3 h-3" />
                                    Membre
                                </Badge>
                            )}

                            {effectiveStatus === "none" && (
                                <Badge variant="outline" className="flex items-center gap-1 border-gray-300">
                                    <UserX className="w-3 h-3" />
                                    Non membre
                                </Badge>
                            )}
                        </div>

                        {/* Petit texte explicatif */}
                        {effectiveStatus === "member" && (
                            <span className="text-xs text-muted-foreground text-right">
                Vous faites partie de cette communauté
                                {isAdmin ? " en tant qu’administrateur." : "."}
              </span>
                        )}

                        {effectiveStatus === "none" && (
                            <span className="text-xs text-muted-foreground text-right">
                Rejoignez cette communauté pour participer aux défis et
                échanges.
              </span>
                        )}

                        {/* Bouton Rejoindre (seulement si non membre) */}
                        {effectiveStatus === "none" && (
                            <JoinButton
                                group={{ idGroup: currentGroup.idGroup, isPublic: currentGroup.isPublic }}
                                status={effectiveStatus}
                                onStatusChange={(newStatus) => {
                                    setOverrideStatus(newStatus);
                                    // 👇 on rafraîchit les données du groupe (members, admin, etc.)
                                    if (idGroup) fetchGroupById(idGroup);
                                }}
                            />
                        )}

                        {/* Bouton Quitter + popup de confirmation (si membre) */}
                        {effectiveStatus === "member" && (
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex items-center gap-1 border-red-300 text-red-700 hover:bg-red-50"
                                    >
                                        <LogOut className="w-3 h-3" />
                                        Quitter la communauté
                                    </Button>
                                </AlertDialogTrigger>

                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>
                                            {isLastAdmin
                                                ? "Transférer les droits d'administrateur"
                                                : isSoleMember
                                                    ? "Supprimer la communauté ?"
                                                    : "Quitter cette communauté ?"}
                                        </AlertDialogTitle>

                                        <AlertDialogDescription className="space-y-2 text-sm">
                                            {isLastAdmin ? (
                                                <>
                                                    <p>
                                                        Vous êtes actuellement le{" "}
                                                        <span className="font-semibold">
                              dernier administrateur
                            </span>{" "}
                                                        de cette communauté.
                                                    </p>
                                                    <p className="mb-3">
                                                        Choisissez un membre à promouvoir administrateur avant de quitter :
                                                    </p>
                                                    <div className="space-y-2 max-h-48 overflow-y-auto">
                                                        {members
                                                            .filter((m) => m.idUser !== currentUserId && !m.isModerator)
                                                            .map((m) => (
                                                                <label
                                                                    key={m.idUser}
                                                                    className="flex items-center gap-2 p-2 rounded border hover:bg-gray-50 cursor-pointer"
                                                                >
                                                                    <input
                                                                        type="radio"
                                                                        name="newModerator"
                                                                        value={m.idUser}
                                                                        checked={selectedNewModerator === m.idUser}
                                                                        onChange={() => setSelectedNewModerator(m.idUser)}
                                                                        className="cursor-pointer"
                                                                    />
                                                                    <div>
                                                                        <p className="text-sm font-medium text-gray-900">
                                                                            {m.name} {m.lastname}
                                                                        </p>
                                                                        {m.username && (
                                                                            <p className="text-xs text-gray-500">
                                                                                @{m.username}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                </label>
                                                            ))}
                                                    </div>
                                                </>
                                            ) : isSoleMember ? (
                                                <>
                                                    <p>
                                                        Vous êtes le{" "}
                                                        <span className="font-semibold">seul membre</span> de cette
                                                        communauté.
                                                    </p>
                                                    <p>
                                                        En quittant, la communauté{" "}
                                                        <span className="font-semibold">{currentGroup.name}</span> sera
                                                        supprimée définitivement.
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <p>
                                                        Vous êtes sur le point de quitter la communauté{" "}
                                                        <span className="font-semibold">
                              {currentGroup.name}
                            </span>
                                                        .
                                                    </p>
                                                    <p>
                                                        Vous ne verrez plus les défis, les membres ni les
                                                        statistiques associées. Vous pourrez toujours la
                                                        rejoindre à nouveau plus tard si elle est publique
                                                        ou si un admin accepte votre demande.
                                                    </p>
                                                </>
                                            )}
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>

                                    <AlertDialogFooter>
                                        <AlertDialogCancel onClick={() => setSelectedNewModerator(null)}>
                                            Annuler
                                        </AlertDialogCancel>

                                        {isLastAdmin ? (
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => {
                                                    if (selectedNewModerator) {
                                                        handleLeaveGroup(selectedNewModerator);
                                                        setSelectedNewModerator(null);
                                                    }
                                                }}
                                                disabled={!selectedNewModerator || isLoadingAction}
                                            >
                                                Transférer et quitter
                                            </AlertDialogAction>
                                        ) : isSoleMember ? (
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleLeaveGroup()}
                                                disabled={isLoadingAction}
                                            >
                                                Oui, supprimer
                                            </AlertDialogAction>
                                        ) : canLeave ? (
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleLeaveGroup()}
                                                disabled={isLoadingAction}
                                            >
                                                Oui, quitter
                                            </AlertDialogAction>
                                        ) : null}
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                </CardHeader>

                {currentGroup.description && (
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {currentGroup.description}
                        </p>
                    </CardContent>
                )}
            </Card>

            {/* TABS : Membres / Défis / Modération */}
            <Tabs defaultValue="members">
                <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-sm">
                    <TabsTrigger
                        value="members"
                        className="flex items-center gap-1.5 data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                    >
                        <Users className="w-4 h-4" />
                        Membres ({members.length})
                    </TabsTrigger>
                    <TabsTrigger
                        value="challenges"
                        className="flex items-center gap-1.5 data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                    >
                        <Trophy className="w-4 h-4" />
                        Défis ({challenges.length})
                    </TabsTrigger>
                    {isAdmin && (
                        <>
                            <TabsTrigger
                                value="moderation"
                                className="flex items-center gap-1.5 data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                Modération
                                {pendingRequests.length > 0 && (
                                    <Badge className="ml-1 bg-red-100 text-red-700 border-0 shadow-sm">
                                        {pendingRequests.length}
                                    </Badge>
                                )}
                            </TabsTrigger>
                            <TabsTrigger
                                value="invite"
                                className="flex items-center gap-1.5 data-[state=active]:bg-[#112A46] data-[state=active]:text-white"
                            >
                                <UserPlus className="w-4 h-4" />
                                Inviter
                            </TabsTrigger>
                        </>
                    )}
                </TabsList>

                <TabsContent value="members" className="mt-4">
                    {members.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Aucun membre pour le moment.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {members.map((m) => {
                                const isCurrentUser = m.idUser === currentUserId;
                                const memberName = `${m.name} ${m.lastname}`;

                                return (
                                    <div
                                        key={m.idUser}
                                        onClick={() => {
                                            if (isCurrentUser) {
                                                navigate('/profil');
                                            } else {
                                                navigate(`/user/${m.idUser}`);
                                            }
                                        }}
                                        className="flex items-center justify-between p-4 rounded-lg border-2 border-gray-200 hover:bg-gray-50/50 shadow-sm bg-white transition-all cursor-pointer hover:border-green-300"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 border-2 border-gray-100">
                                                <AvatarFallback className="bg-blue-50 text-[#112A46] font-medium">
                                                    {(m.name?.[0] ?? m.username?.[0] ?? "?").toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-semibold text-[#112A46]">
                                                    {memberName}
                                                    {isCurrentUser && (
                                                        <span className="ml-2 text-xs text-gray-500 font-normal">
                                                            (vous)
                                                        </span>
                                                    )}
                                                </p>
                                                {m.username && (
                                                    <p className="text-xs text-gray-500">
                                                        @{m.username}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {m.isModerator && (
                                                <Badge className="bg-[#112A46] text-white shadow-sm">
                                                    Admin
                                                </Badge>
                                            )}

                                            {/* Actions de modération (visible uniquement pour les admins) */}
                                            {isAdmin && !isCurrentUser && (
                                                <div className="flex gap-1">
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 px-2"
                                                                title={
                                                                    m.isModerator
                                                                        ? "Rétrograder"
                                                                        : "Promouvoir modérateur"
                                                                }
                                                            >
                                                                <ShieldIcon className="w-3 h-3" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>
                                                                    {m.isModerator
                                                                        ? "Rétrograder ce membre ?"
                                                                        : "Promouvoir ce membre ?"}
                                                                </AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    {m.isModerator
                                                                        ? `${memberName} ne sera plus modérateur de cette communauté.`
                                                                        : `${memberName} deviendra modérateur de cette communauté et pourra gérer les demandes et les membres.`}
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                                <AlertDialogAction
                                                                    onClick={() =>
                                                                        handleToggleModerator(
                                                                            m.idUser,
                                                                            memberName,
                                                                            m.isModerator ?? false
                                                                        )
                                                                    }
                                                                    disabled={moderating}
                                                                >
                                                                    Confirmer
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>

                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="h-8 px-2 border-red-300 text-red-700 hover:bg-red-50"
                                                                title="Retirer du groupe"
                                                            >
                                                                <UserX className="w-3 h-3" />
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>
                                                                    Retirer ce membre ?
                                                                </AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    {memberName} sera retiré de la communauté et ne
                                                                    pourra plus voir son contenu. Cette action est
                                                                    irréversible.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                                                <AlertDialogAction
                                                                    className="bg-red-600 hover:bg-red-700"
                                                                    onClick={() =>
                                                                        handleKickMember(m.idUser, memberName)
                                                                    }
                                                                    disabled={moderating}
                                                                >
                                                                    Retirer
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="challenges" className="mt-4">
                    <div className="space-y-4">
                        {/* Bouton créer un défi + filtres */}
                        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                            {isAdmin && (
                                <Button
                                    onClick={() => navigate(`/groups/${idGroup}/challenges/create`)}
                                    className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
                                >
                                    <Trophy className="w-4 h-4 mr-2" />
                                    Créer un défi
                                </Button>
                            )}

                            {/* Filtres */}
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant={currentFilter === 'all' ? 'default' : 'outline'}
                                    onClick={() => setFilter('all')}
                                    className={currentFilter === 'all' ? 'bg-[#112A46] text-white' : ''}
                                >
                                    Tous
                                </Button>
                                <Button
                                    size="sm"
                                    variant={currentFilter === 'active' ? 'default' : 'outline'}
                                    onClick={() => setFilter('active')}
                                    className={currentFilter === 'active' ? 'bg-[#112A46] text-white' : ''}
                                >
                                    En cours
                                </Button>
                                <Button
                                    size="sm"
                                    variant={currentFilter === 'upcoming' ? 'default' : 'outline'}
                                    onClick={() => setFilter('upcoming')}
                                    className={currentFilter === 'upcoming' ? 'bg-[#112A46] text-white' : ''}
                                >
                                    À venir
                                </Button>
                                <Button
                                    size="sm"
                                    variant={currentFilter === 'completed' ? 'default' : 'outline'}
                                    onClick={() => setFilter('completed')}
                                    className={currentFilter === 'completed' ? 'bg-[#112A46] text-white' : ''}
                                >
                                    Terminés
                                </Button>
                            </div>
                        </div>

                        {/* Liste des défis */}
                        {isLoadingChallenges ? (
                            <div className="flex items-center justify-center py-8">
                                <p className="text-sm text-muted-foreground">Chargement des défis...</p>
                            </div>
                        ) : challenges.length === 0 ? (
                            <Card className="border-[#b8e6c2] bg-white/80">
                                <CardContent className="p-8 text-center">
                                    <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-sm text-muted-foreground mb-4">
                                        Aucun défi pour le moment.
                                    </p>
                                    {isAdmin && (
                                        <Button
                                            onClick={() => navigate(`/groups/${idGroup}/challenges/create`)}
                                            className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
                                        >
                                            <Trophy className="w-4 h-4 mr-2" />
                                            Créer le premier défi
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-2">
                                {challenges
                                    .filter((c) => currentFilter === 'all' || c.status === currentFilter)
                                    .map((challenge) => (
                                        <ChallengeCard
                                            key={challenge.idChallenge}
                                            challenge={challenge}
                                            onValidate={() => handleValidateChallenge(challenge.idChallenge)}
                                            onViewDetails={() => navigate(`/challenges/${challenge.idChallenge}`)}
                                        />
                                    ))}
                                {challenges.filter((c) => currentFilter === 'all' || c.status === currentFilter).length === 0 && (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        Aucun défi {currentFilter === 'active' ? 'en cours' : currentFilter === 'upcoming' ? 'à venir' : 'terminé'}.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </TabsContent>

                {/* Onglet Modération (visible uniquement pour les admins) */}
                {isAdmin && (
                    <TabsContent value="moderation" className="mt-4">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Demandes d'adhésion</h3>
                                {!isLoadingRequests && (
                                    <Badge variant="outline">
                                        {pendingRequests.length} demande{pendingRequests.length > 1 ? "s" : ""}
                                    </Badge>
                                )}
                            </div>

                            {isLoadingRequests ? (
                                <div className="space-y-2">
                                    {[...Array(2)].map((_, i) => (
                                        <Card key={i} className="border-[#b8e6c2] bg-white/80">
                                            <CardContent className="p-3">
                                                <div className="flex items-center gap-3">
                                                    <Skeleton className="h-10 w-10 rounded-full" />
                                                    <div className="flex-1 space-y-2">
                                                        <Skeleton className="h-4 w-40" />
                                                        <Skeleton className="h-3 w-32" />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Skeleton className="h-9 w-24" />
                                                        <Skeleton className="h-9 w-24" />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : pendingRequests.length === 0 ? (
                                <Card className="border-[#b8e6c2] bg-white/80">
                                    <CardContent className="p-6 text-center">
                                        <p className="text-sm text-muted-foreground">
                                            Aucune demande en attente.
                                        </p>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="space-y-2">
                                    {pendingRequests.map((request) => (
                                        <Card
                                            key={request.idUser}
                                            className="border-2 border-gray-200 hover:bg-gray-50/50 shadow-sm bg-white transition-all"
                                        >
                                            <CardContent className="p-4">
                                                <div className="flex items-center justify-between gap-4">
                                                    <div
                                                        className="flex items-center gap-3 flex-1 cursor-pointer hover:bg-gray-50/50 rounded-lg p-2 -m-2 transition-colors"
                                                        onClick={() => navigate(`/user/${request.idUser}`)}
                                                    >
                                                        <Avatar className="h-12 w-12 border-2 border-gray-100">
                                                            <AvatarFallback className="bg-blue-50 text-[#112A46] font-medium">
                                                                {(
                                                                    request.name?.[0] ??
                                                                    request.username?.[0] ??
                                                                    "?"
                                                                ).toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-semibold text-[#112A46]">
                                                                {request.name} {request.lastname}
                                                            </p>
                                                            {request.username && (
                                                                <p className="text-xs text-gray-500">
                                                                    @{request.username}
                                                                </p>
                                                            )}
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                Demandé le{" "}
                                                                {new Date(request.requestedAt).toLocaleDateString(
                                                                    "fr-FR"
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            className="bg-green-600 text-white hover:bg-green-700 shadow-sm"
                                                            onClick={() => handleApproveRequest(request.idUser)}
                                                            disabled={moderating}
                                                        >
                                                            <UserCheck className="w-4 h-4 mr-1" />
                                                            Approuver
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="border-red-300 text-red-700 hover:bg-red-50"
                                                            onClick={() => handleRejectRequest(request.idUser)}
                                                            disabled={moderating}
                                                        >
                                                            <UserX className="w-4 h-4 mr-1" />
                                                            Rejeter
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    </TabsContent>
                )}

                {/* Onglet Inviter (visible uniquement pour les admins) */}
                {isAdmin && idGroup && (
                    <TabsContent value="invite" className="mt-4">
                        <InviteMembersTab idGroup={idGroup} />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    );
}
