import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

interface Participant {
    idUser: string;
    name: string | null;
    lastname: string | null;
    username: string | null;
    isValidated: boolean;
    completedDate: string | null;
}

interface ChallengeParticipantsListProps {
    participants: Participant[];
}

export default function ChallengeParticipantsList({
    participants
}: ChallengeParticipantsListProps) {
    // Trier : validés en premier, puis par ordre alphabétique
    const sortedParticipants = [...participants].sort((a, b) => {
        if (a.isValidated !== b.isValidated) {
            return a.isValidated ? -1 : 1;
        }
        const nameA = `${a.name || ''} ${a.lastname || ''}`.trim();
        const nameB = `${b.name || ''} ${b.lastname || ''}`.trim();
        return nameA.localeCompare(nameB);
    });

    if (participants.length === 0) {
        return (
            <div className="text-center py-8 text-sm text-muted-foreground">
                Aucun participant pour le moment.
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {sortedParticipants.map((participant) => (
                <div
                    key={participant.idUser}
                    className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-[#112A46] text-white text-xs">
                                {participant.name?.[0]?.toUpperCase() ?? '?'}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-sm font-medium text-[#112A46]">
                                {participant.name} {participant.lastname}
                            </p>
                            {participant.username && (
                                <p className="text-xs text-muted-foreground">
                                    @{participant.username}
                                </p>
                            )}
                        </div>
                    </div>

                    {participant.isValidated ? (
                        <div className="flex flex-col items-end gap-1">
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Validé
                            </Badge>
                            {participant.completedDate && (
                                <span className="text-xs text-gray-500">
                                    {new Date(participant.completedDate).toLocaleDateString('fr-FR')}
                                </span>
                            )}
                        </div>
                    ) : (
                        <Badge variant="outline" className="bg-gray-50 text-gray-600">
                            En cours
                        </Badge>
                    )}
                </div>
            ))}
        </div>
    );
}
