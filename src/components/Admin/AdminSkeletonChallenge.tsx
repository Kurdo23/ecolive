import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface ChallengeSkeletonProps {
    count?: number;
}

export default function ChallengeSkeleton({ count = 3 }: ChallengeSkeletonProps) {
    return (
        <>
            {Array.from({ length: count }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                    <CardHeader>
                        <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/2 mt-2"></div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </>
    );
}
