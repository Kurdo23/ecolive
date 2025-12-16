import { Badge } from "@/components/ui/badge";

interface ChallengeStatusBadgeProps {
    status: 'upcoming' | 'active' | 'completed' | 'archived';
}

export default function ChallengeStatusBadge({ status }: ChallengeStatusBadgeProps) {
    const config = {
        upcoming: {
            label: "À venir",
            className: "bg-blue-100 text-blue-800 border-blue-200"
        },
        active: {
            label: "En cours",
            className: "bg-green-100 text-green-800 border-green-200"
        },
        completed: {
            label: "Terminé",
            className: "bg-gray-100 text-gray-800 border-gray-200"
        },
        archived: {
            label: "Archivé",
            className: "bg-gray-200 text-gray-600 border-gray-300"
        }
    };

    const { label, className } = config[status];

    return (
        <Badge variant="outline" className={className}>
            {label}
        </Badge>
    );
}
