import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Users } from "lucide-react";
import { useJoinGroupActions } from "@/hooks/useGroups";
import type { MembershipStatus } from "@/domain/groups/MembershipStatus";

type JoinButtonProps = {
    group: {
        idGroup: number;
        isPublic: boolean;
    };
    status: MembershipStatus;
    onStatusChange?: (status: MembershipStatus) => void;
};

export function JoinButton({ group, status, onStatusChange }: JoinButtonProps) {
    const { join, loading } = useJoinGroupActions();
    const [localStatus, setLocalStatus] = useState<MembershipStatus>(status);

    const effectiveStatus = localStatus;

    const handleClick = async () => {
        if (effectiveStatus === "member" || effectiveStatus === "pending") return;

        try {
            const newStatus = await join(group.idGroup); // "member" | "pending"
            // Même union que MembershipStatus, donc cast direct
            const mappedStatus: MembershipStatus = newStatus;
            setLocalStatus(mappedStatus);
            onStatusChange?.(mappedStatus);
        } catch {
            // erreur déjà logged dans le hook, tu pourras plus tard mettre un toast
        }
    };

    let label: string;
    let disabled = loading;

    if (effectiveStatus === "member") {
        label = "Vous êtes membre";
        disabled = true;
    } else if (effectiveStatus === "pending") {
        label = "Demande en attente";
        disabled = true;
    } else {
        label = group.isPublic ? "Rejoindre la communauté" : "Demander à rejoindre";
    }

return (
        <Button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            className="inline-flex items-center gap-2 bg-[#77DD77] text-black hover:text-purple-400 hover:brightness-105 disabled:opacity-70"
        >
            {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Users className="h-4 w-4" />
            )}
            <span>{label}</span>
        </Button>
    );
}
