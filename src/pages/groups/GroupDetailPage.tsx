import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useGroupDetails } from "@/hooks/useGroups";
import { JoinButton } from "@/components/groups/JoinButton";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Globe2, Lock, ShieldCheck, Trophy } from "lucide-react";

export default function GroupDetailPage() {
    const { id } = useParams();
    const idGroup = id ? Number(id) : undefined;

    const { group, loading, error } = useGroupDetails(idGroup);

    // TODO: remplace ça par ton vrai user store
    const currentUserId = ""; // ex: useAuthStore((s) => s.user?.id ?? "")

    const { status } = useMemo(() => {
        if (!group || !currentUserId) {
            return { status: "none" as const };
        }

        const isMember = group.members.some((m) => m.idUser === currentUserId);
        const hasPendingRequest = false;

        if (isMember) return { status: "member" as const };
        if (hasPendingRequest) return { status: "pending" as const };
        return { status: "none" as const };
    }, [group, currentUserId]);

    if (loading || !idGroup) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-muted-foreground">Chargement de la communauté...</p>
            </div>
        );
    }

    if (error || !group) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-destructive">Impossible de charger cette communauté.</p>
            </div>
        );
    }

    const initials =
        (group.name?.[0]?.toUpperCase() ?? "C") + (group.name?.split(" ")[1]?.[0]?.toUpperCase() ?? "");

    return (
        <div className="space-y-6">
            {/* Header */}
            <Card>
                <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                            {/* Si plus tard tu as un logo: <AvatarImage src={group.logo ?? undefined} alt={group.name} /> */}
                            <AvatarFallback className="bg-[#77DD77]/20 text-[#112A46]">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-xl">{group.name}</CardTitle>
                            <div className="flex flex-wrap gap-2 mt-1">
                                <Badge variant="outline" className="flex items-center gap-1">
                                    {group.isOpen ? (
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
                                    <Badge className="bg-[#77DD77] text-black hover:bg-[#77DD77] flex items-center gap-1">
                                        <ShieldCheck className="w-3 h-3" />
                                        Certifiée
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <JoinButton
                            group={{ idGroup: group.idGroup, isOpen: group.isOpen }}
                            status={status}
                            onAfterAction={() => {
                                // TODO: plus tard tu pourras rajouter un refetch si nécessaire
                                // par ex: refetchGroup();
                            }}
                        />
                    </div>
                </CardHeader>

                {group.description && (
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{group.description}</p>
                    </CardContent>
                )}
            </Card>

            {/* Tabs membres / défis */}
            <Tabs defaultValue="members">
                <TabsList>
                    <TabsTrigger value="members" className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        Membres ({group.members.length})
                    </TabsTrigger>
                    <TabsTrigger value="challenges" className="flex items-center gap-1">
                        <Trophy className="w-4 h-4" />
                        Défis ({group.challenges.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="members" className="mt-4">
                    {group.members.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Aucun membre pour le moment.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {group.members.map((m) => (
                                <div
                                    key={m.idUser}
                                    className="
                                    flex items-center justify-between p-3
                                    rounded-lg
                                    border border-[#b8e6c2]
                                    hover:bg-white/30
                                    shadow-sm
                                    bg-white/80
                                    transition-all
                                  "
                                >

                                <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback>
                                                {(m.name?.[0] ?? m.username?.[0] ?? "?").toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="text-sm font-medium">
                                                {m.name} {m.lastname}
                                            </p>
                                            {m.username && (
                                                <p className="text-xs text-muted-foreground">@{m.username}</p>
                                            )}
                                        </div>
                                    </div>
                                    {m.isModerator && (
                                        <Badge variant="outline" className="text-xs">
                                            Modérateur
                                        </Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="challenges" className="mt-4">
                    {group.challenges.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Aucun défi pour le moment.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {group.challenges.map((c) => (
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
