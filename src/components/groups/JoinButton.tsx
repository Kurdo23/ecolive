// src/components/groups/JoinButton.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Users } from "lucide-react";
import { useJoinGroupActions } from "@/hooks/useGroups";

type MembershipStatus = "none" | "member" | "pending";

type JoinButtonProps = {
    group: {
        idGroup: number;
        isOpen: boolean;
    };
    status: MembershipStatus; // calculé par la page (en fonction de GroupMember / GroupJoinRequest)
    onAfterAction?: () => void; // pour refetch ou afficher un toast
};

export function JoinButton({ group, status, onAfterAction }: JoinButtonProps) {
    const { joinOpen, requestJoin } = useJoinGroupActions();
    const [loading, setLoading] = useState(false);

    const handleClick = async () => {
        if (status === "member" || status === "pending") return;

        setLoading(true);
        try {
            if (group.isOpen) {
                await joinOpen(group.idGroup);
                // toast success "Vous avez rejoint la communauté"
            } else {
                await requestJoin(group.idGroup);
                // toast success "Demande d'adhésion envoyée"
            }

            onAfterAction?.();
        } catch (e) {
            // TODO: brancher un toast d'erreur global
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    // Label + état en fonction du statut
    let label = "";
    let disabled = loading;

    if (status === "member") {
        label = "Vous êtes membre";
        disabled = true;
    } else if (status === "pending") {
        label = "Demande en attente";
        disabled = true;
    } else {
        label = group.isOpen ? "Rejoindre la communauté" : "Demander à rejoindre";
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
