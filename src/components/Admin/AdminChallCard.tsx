import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';



interface AdminChallCardProps {
    title: string;
    icon?: React.ComponentType<{ className?: string }>;
    iconColor?: string;
    total: number;
}

const ChallCard: React.FC<AdminChallCardProps> = ({
    title,
    icon : Icon,
    iconColor,
    total
}) => {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {Icon && <Icon className={`h-4 w-4 ${iconColor}`} />}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{total}</div>
            </CardContent>
        </Card>
    )
}

export default ChallCard;