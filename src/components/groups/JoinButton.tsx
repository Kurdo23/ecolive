import {useState} from "react";
import {Button} from "@/components/ui/button";
import {Loader2, Users} from "lucide-react";
import {useGroupsStore} from "@/store/useGroupsStore";
import type {MembershipStatus} from "@/domain/types/MembershipStatus.ts";
import {toast} from "sonner";

type JoinButtonProps = {
    group: {
        idGroup: number;
        isPublic: boolean;
    };
    status: MembershipStatus;
    onStatusChange?: (status: MembershipStatus) => void;
};

export function JoinButton({ group, status, onStatusChange }: JoinButtonProps) {
    const { joinGroup, isLoadingAction } = useGroupsStore();
    const [localStatus, setLocalStatus] = useState<MembershipStatus>(status);

    const effectiveStatus = localStatus;

    const handleClick = async () => {
        if (effectiveStatus === "member" || effectiveStatus === "pending") return;

        try {
            // Même union que MembershipStatus, donc cast direct
            const mappedStatus: MembershipStatus = await joinGroup(group.idGroup); // status "member" | "pending"
            setLocalStatus(mappedStatus);
            onStatusChange?.(mappedStatus);

            // Afficher un toast selon le statut
            if (mappedStatus === "member") {
                toast.success("Vous avez rejoint la communauté avec succès!");
            } else if (mappedStatus === "pending") {
                toast.info("Votre demande a été envoyée et est en attente d'approbation.");
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : "Impossible de rejoindre la communauté.";
            toast.error(message);
        }
    };

    let label: string;
    let disabled = isLoadingAction;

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
            {isLoadingAction ? (
                <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
                <Users className="h-4 w-4" />
            )}
            <span>{label}</span>
        </Button>
    );
}
