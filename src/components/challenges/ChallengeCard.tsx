import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ChallengeStatusBadge from "./ChallengeStatusBadge";
import { Users, Target } from "lucide-react";
import type { ChallengeWithStats } from "@/domain/interfaces/ChallengeWithStats";

interface ChallengeCardProps {
    challenge: ChallengeWithStats;
    onValidate?: () => void;
    onViewDetails?: () => void;
}

export default function ChallengeCard({
    challenge,
    onValidate,
    onViewDetails
}: ChallengeCardProps) {
    const canValidate =
        challenge.status === 'active' &&
        challenge.userParticipation &&
        !challenge.userParticipation.isValidated;

    return (
        <Card className="border-2 border-gray-200 hover:bg-gray-50/50 transition-all cursor-pointer">
            <CardContent className="p-4" onClick={onViewDetails}>
                {/* En-tête */}
                <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <Target className="w-4 h-4 text-[#112A46]" />
                            <h3 className="text-sm font-semibold text-[#112A46] line-clamp-1">
                                {challenge.name}
                            </h3>
                        </div>
                        {challenge.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2">
                                {challenge.description}
                            </p>
                        )}
                    </div>
                    <ChallengeStatusBadge status={challenge.status} />
                </div>

                {/* Objectif */}
                <div className="mb-3">
                    <Badge variant="outline" className="text-xs">
                        Objectif : -{challenge.objective}% CO2
                    </Badge>
                </div>

                {/* Statistiques */}
                <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                        <Users className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-600">
                            {challenge.totalValidated}/{challenge.totalParticipants} validé(s)
                        </span>
                        <span className="text-xs text-gray-500">
                            ({challenge.validationRate}%)
                        </span>
                    </div>
                    <Progress value={challenge.validationRate} className="h-1.5" />
                </div>

                {/* Dates */}
                <div className="flex items-center gap-2 mb-3 text-xs text-gray-500">
                    <span>
                        {new Date(challenge.startDateTime).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short'
                        })}
                    </span>
                    <span>→</span>
                    <span>
                        {new Date(challenge.endDateTime).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short'
                        })}
                    </span>
                    {challenge.daysRemaining !== null && challenge.status === 'active' && (
                        <Badge variant="outline" className="ml-auto text-xs">
                            {challenge.daysRemaining} jour(s) restant(s)
                        </Badge>
                    )}
                </div>

                {/* Actions */}
                <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    {canValidate && onValidate && (
                        <Button
                            size="sm"
                            onClick={onValidate}
                            className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
                        >
                            Valider
                        </Button>
                    )}
                    {challenge.userParticipation?.isValidated && (
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                            Validé
                        </Badge>
                    )}
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={onViewDetails}
                        className="ml-auto"
                    >
                        Détails
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
