import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChallengeLeaderboardEntry } from "@/domain/interfaces/ChallengeLeaderboardEntry";

interface ChallengeLeaderboardProps {
    leaderboard: ChallengeLeaderboardEntry[];
    currentUserId: string;
}

export default function ChallengeLeaderboard({
    leaderboard,
    currentUserId
}: ChallengeLeaderboardProps) {
    if (leaderboard.length === 0) {
        return (
            <div className="text-center py-8">
                <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">
                    Aucun défi validé pour le moment.
                </p>
            </div>
        );
    }

    const getMedalColor = (rank: number) => {
        switch (rank) {
            case 1: return "bg-yellow-100 text-yellow-700 border-yellow-300";
            case 2: return "bg-gray-200 text-gray-700 border-gray-300";
            case 3: return "bg-amber-100 text-amber-700 border-amber-300";
            default: return "bg-gray-100 text-gray-600";
        }
    };

    const getAvatarSize = (rank: number) => {
        switch (rank) {
            case 1: return "h-16 w-16";
            case 2: return "h-14 w-14";
            case 3: return "h-12 w-12";
            default: return "h-10 w-10";
        }
    };

    const topThree = leaderboard.slice(0, 3);
    const others = leaderboard.slice(3);

    return (
        <div className="space-y-6">
            {/* Podium pour le top 3 */}
            {topThree.length > 0 && (
                <div className="flex justify-center items-end gap-4 mb-6 pt-4">
                    {topThree.map((entry) => (
                        <div
                            key={entry.idUser}
                            className={cn(
                                "flex flex-col items-center text-center",
                                entry.rank === 1 && "order-2",
                                entry.rank === 2 && "order-1",
                                entry.rank === 3 && "order-3"
                            )}
                        >
                            <Avatar className={getAvatarSize(entry.rank)}>
                                <AvatarFallback className="bg-[#112A46] text-white">
                                    {entry.name?.[0]?.toUpperCase() ?? '?'}
                                </AvatarFallback>
                            </Avatar>
                            <Badge
                                variant="outline"
                                className={cn("mt-2", getMedalColor(entry.rank))}
                            >
                                <Medal className="w-3 h-3 mr-1" />
                                #{entry.rank}
                            </Badge>
                            <p className="text-sm font-semibold mt-1 text-[#112A46]">
                                {entry.name} {entry.lastname?.[0]}.
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {entry.totalChallengesCompleted} défi(s)
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Liste complète */}
            {others.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-sm font-semibold text-gray-600 mb-3">
                        Classement complet
                    </h4>
                    {others.map((entry) => (
                        <div
                            key={entry.idUser}
                            className={cn(
                                "flex items-center justify-between p-3 rounded-lg border transition-colors",
                                entry.idUser === currentUserId
                                    ? "bg-blue-50 border-blue-200"
                                    : "border-gray-200 hover:bg-gray-50"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <Badge variant="outline" className="text-xs w-8 justify-center">
                                    #{entry.rank}
                                </Badge>
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback className="bg-[#112A46] text-white text-xs">
                                        {entry.name?.[0]?.toUpperCase() ?? '?'}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm font-medium text-[#112A46]">
                                        {entry.name} {entry.lastname}
                                        {entry.idUser === currentUserId && (
                                            <span className="ml-2 text-xs text-blue-600 font-normal">
                                                (vous)
                                            </span>
                                        )}
                                    </p>
                                    {entry.username && (
                                        <p className="text-xs text-muted-foreground">
                                            @{entry.username}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-[#112A46]">
                                    {entry.totalChallengesCompleted}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    défi(s)
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
