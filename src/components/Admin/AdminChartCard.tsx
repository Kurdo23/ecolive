import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ChartCardProps {
    title: string;
    description?: string;
    children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({
                                                 title,
                                                 description,
                                                 children,
                                             }) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent>
                {children}
            </CardContent>
        </Card>
    );
};

export default ChartCard;