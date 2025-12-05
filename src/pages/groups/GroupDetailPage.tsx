import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useGroupDetails } from "@/hooks/useGroups";
import { JoinButton } from "@/components/groups/JoinButton";
import { useAuthStore } from "@/store/useAuthContextStore";
import { useLeaveGroupActions } from "@/hooks/useGroups";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { MembershipStatus } from "@/domain/types/MembershipStatus.ts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
} from "lucide-react";

export default function GroupDetailPage() {
    const { id } = useParams();
    const idGroup = id ? Number(id) : undefined;
    const { group, loading, error, reload } = useGroupDetails(idGroup);
    const session = useAuthStore((s) => s.session);
    const currentUserId = session?.user?.id ?? "";
    const navigate = useNavigate();
    const { leave, loading: leaving } = useLeaveGroupActions();
    const [selectedNewModerator, setSelectedNewModerator] = useState<string | null>(null);

    const handleLeaveGroup = async (newModeratorId?: string) => {
        if (!idGroup) return;

        try {
            await leave(idGroup, newModeratorId);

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

    const membership = useMemo(() => {
        if (!group || !currentUserId) {
            return {
                status: "none" as MembershipStatus,
                isAdmin: false,
                hasOtherAdmin: false,
            };
        }

        const members = group.members;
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
    }, [group, currentUserId]);

    const { status, isAdmin, hasOtherAdmin } = membership;
    const [overrideStatus, setOverrideStatus] =
        useState<MembershipStatus | null>(null);
    const effectiveStatus = overrideStatus ?? status;

    if (loading) {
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

    if (error || !group) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-destructive">
                    Impossible de charger cette communauté.
                </p>
            </div>
        );
    }

    const initials =
        (group.name?.[0]?.toUpperCase() ?? "C") +
        (group.name?.split(" ")[1]?.[0]?.toUpperCase() ?? "");

    const members = group.members;
    const challenges = group.challenges;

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
                        <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-[#77DD77]/20 text-[#112A46]">
                                {initials}
                            </AvatarFallback>
                        </Avatar>

                        <div>
                            <CardTitle className="text-xl">{group.name}</CardTitle>
                            <div className="flex flex-wrap gap-2 mt-1">
                                <Badge variant="outline" className="flex items-center gap-1">
                                    {group.isPublic ? (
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

                                {group.isCertified && (
                                    <Badge className="flex items-center gap-1 bg-[#77DD77] text-[#112A46]">
                                        <ShieldCheck className="w-3 h-3" />
                                        Certifiée
                                    </Badge>
                                )}

                                <Badge variant="secondary" className="flex items-center gap-1">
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
                                <Badge className="flex items-center gap-1 bg-[#1c7c54] text-white">
                                    <ShieldIcon className="w-3 h-3" />
                                    Admin
                                </Badge>
                            )}

                            {effectiveStatus === "member" && !isAdmin && (
                                <Badge className="flex items-center gap-1 bg-[#77DD77] text-[#112A46]">
                                    <UserCheck className="w-3 h-3" />
                                    Membre
                                </Badge>
                            )}

                            {effectiveStatus === "none" && (
                                <Badge variant="outline" className="flex items-center gap-1">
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
                                group={{ idGroup: group.idGroup, isPublic: group.isPublic }}
                                status={effectiveStatus}
                                onStatusChange={(newStatus) => {
                                    setOverrideStatus(newStatus);
                                    // 👇 on rafraîchit les données du groupe (members, admin, etc.)
                                    reload();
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
                                                        <span className="font-semibold">{group.name}</span> sera
                                                        supprimée définitivement.
                                                    </p>
                                                </>
                                            ) : (
                                                <>
                                                    <p>
                                                        Vous êtes sur le point de quitter la communauté{" "}
                                                        <span className="font-semibold">
                              {group.name}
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
                                                disabled={!selectedNewModerator || leaving}
                                            >
                                                Transférer et quitter
                                            </AlertDialogAction>
                                        ) : isSoleMember ? (
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleLeaveGroup()}
                                                disabled={leaving}
                                            >
                                                Oui, supprimer
                                            </AlertDialogAction>
                                        ) : canLeave ? (
                                            <AlertDialogAction
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleLeaveGroup()}
                                                disabled={leaving}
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

                {group.description && (
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {group.description}
                        </p>
                    </CardContent>
                )}
            </Card>

            {/* TABS : Membres / Défis */}
            <Tabs defaultValue="members">
                <TabsList>
                    <TabsTrigger value="members" className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Membres ({members.length})
                    </TabsTrigger>
                    <TabsTrigger value="challenges" className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        Défis ({challenges.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="members" className="mt-4">
                    {members.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Aucun membre pour le moment.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {members.map((m) => (
                                <div
                                    key={m.idUser}
                                    className="flex items-center justify-between p-3 rounded-lg border border-[#b8e6c2] hover:bg-white/30 shadow-sm bg-white/80 transition-all"
                                >
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback className="bg-[#77DD77]/20 text-[#112A46]">
                                                {(m.name?.[0] ?? m.username?.[0] ?? "?").toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-medium">
                                                {m.name} {m.lastname}
                                            </p>
                                            {m.username && (
                                                <p className="text-xs text-muted-foreground">
                                                    @{m.username}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {m.isModerator && (
                                        <Badge className="bg-[#77DD77] text-[#112A46]">
                                            Admin
                                        </Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="challenges" className="mt-4">
                    {challenges.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Aucun défi pour le moment.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {challenges.map((c) => (
                                <div
                                    key={c.idChallenge}
                                    className="flex flex-col gap-1 p-2 rounded-md border border-border"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium">{c.name}</p>
                                        {/* TODO plus tard : badge "en cours / terminé" */}
                                    </div>
                                    {c.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2">
                                            {c.description}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}
