import { Link } from "react-router-dom";
import { useGroupsList } from "@/hooks/useGroups.ts";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card.tsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button.tsx";
import { Building2, Globe2, Lock, Users } from "lucide-react";

export default function GroupsListPage() {
    const { groups, loading, error } = useGroupsList();

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-muted-foreground">Chargement des communautés...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-full">
                <p className="text-destructive">Erreur lors du chargement des communautés.</p>
            </div>
        );
    }

    if (!groups || groups.length === 0) {
        return (
            <div className="flex flex-col items-center gap-4 py-10">
                <p className="text-muted-foreground">Aucune communauté pour l’instant.</p>
                <Button asChild className="bg-[#77DD77] text-black hover:text-[#112A46] hover:brightness-105">
                    <Link to="/groups/create">Créer la première communauté</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Communautés</h1>
                    <p className="text-sm text-black text-muted-foreground">
                        Rejoignez une communauté ou créez la vôtre pour avancer ensemble sur votre empreinte carbone.
                    </p>
                </div>
                <Button
                    asChild
                    className="flex items-center gap-2 hover:bg-[#4CCB6E] hover:text-white bg-white text-purple-400 shadow-md"
                >
                    <Link to="/groups/create">
                        <Users className="w-4 h-4" />
                        <span>Créer une communauté</span>
                    </Link>
                </Button>

            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                {groups.map((group) => (
                    <Card key={group.idGroup} className="flex flex-col justify-between">
                        <CardHeader className="flex flex-row items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Building2 className="w-5 h-5" />
                                <CardTitle className="text-lg">{group.name}</CardTitle>
                            </div>
                            <div className="flex flex-wrap gap-2 justify-end">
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
                                    <Badge className="bg-[#77DD77] text-black hover:bg-[#77DD77]">
                                        Certifié
                                    </Badge>
                                )}
                            </div>
                        </CardHeader>

                        <CardContent>
                            <p className="text-sm text-muted-foreground line-clamp-3">
                                {group.description || "Aucune description pour cette communauté."}
                            </p>
                        </CardContent>

                        <CardFooter className="flex justify-end">
                            <Button
                                asChild
                                variant="outline"
                                className="border-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/10"
                            >
                                <Link to={`/groups/${group.idGroup}`}>Voir la communauté</Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
