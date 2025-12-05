import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StatCardProps {
    title: string;
    value: string | number;
    description?: string;
    icon?: React.ComponentType<{ className?: string }>;
    iconColor?: string;
    valueClassName?: string;
    descriptionClassName?: string;
    className?: string;
}

const StatCard: React.FC<StatCardProps> = ({
                                               title,
                                               value,
                                               description,
                                               icon: Icon,
                                               iconColor = 'text-blue-600',
                                               valueClassName = 'text-2xl font-bold',
                                               descriptionClassName = 'text-xs text-slate-600 mt-1',
                                               className = '',
                                           }) => {
    return (
        <Card className={className}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {Icon && <Icon className={`h-4 w-4 ${iconColor}`} />}
            </CardHeader>
            <CardContent>
                <div className={valueClassName}>{value}</div>
                {description && (
                    <p className={descriptionClassName}>{description}</p>
                )}
            </CardContent>
        </Card>
    );
};

export default StatCard;