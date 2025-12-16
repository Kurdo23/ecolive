import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2 } from "lucide-react";
import type { ChallengeWithStats } from "@/domain/interfaces/ChallengeWithStats";

interface ChallengeValidationButtonProps {
    challenge: ChallengeWithStats;
    onValidate: () => Promise<void>;
}

export default function ChallengeValidationButton({
    challenge,
    onValidate
}: ChallengeValidationButtonProps) {
    const [isValidating, setIsValidating] = useState(false);

    const handleValidate = async () => {
        setIsValidating(true);
        try {
            await onValidate();
        } finally {
            setIsValidating(false);
        }
    };

    // Si l'utilisateur n'est pas participant
    if (!challenge.userParticipation) {
        return null;
    }

    // Si déjà validé
    if (challenge.userParticipation.isValidated) {
        const validatedDate = challenge.userParticipation.completedDate
            ? new Date(challenge.userParticipation.completedDate).toLocaleDateString('fr-FR')
            : '';

        return (
            <Badge className="bg-green-100 text-green-800 border-green-200">
                <CheckCircle2 className="w-3 h-3 mr-1" />
                Validé le {validatedDate}
            </Badge>
        );
    }

    // Si le défi est terminé
    if (challenge.status === 'completed' || challenge.status === 'archived') {
        return (
            <Badge variant="outline" className="bg-gray-100 text-gray-600">
                Défi terminé
            </Badge>
        );
    }

    // Si le défi est à venir
    if (challenge.status === 'upcoming') {
        return (
            <Badge variant="outline" className="bg-blue-100 text-blue-600">
                Défi à venir
            </Badge>
        );
    }

    // Si actif et non validé : bouton de validation
    return (
        <Button
            onClick={handleValidate}
            disabled={isValidating}
            className="bg-[#77DD77] text-[#112A46] hover:bg-[#77DD77]/90"
        >
            {isValidating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            J'ai réalisé ce défi
        </Button>
    );
}
