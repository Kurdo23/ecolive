import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, CheckCircle, FileText } from 'lucide-react';

interface ReportStatsCardsProps {
    totalReports: number;
    pendingReports: number;
    reviewedReports: number;
}

/**
 * Cartes de statistiques pour la page de signalements
 */
export const ReportStatsCards: React.FC<ReportStatsCardsProps> = ({
    totalReports,
    pendingReports,
    reviewedReports
}) => {
    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                        Total Signalements
                    </CardTitle>
                    <FileText className="h-5 w-5 text-slate-400" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{totalReports}</div>
                    <p className="text-xs text-slate-500 mt-1">
                        Tous les signalements créés
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                        En Attente
                    </CardTitle>
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-orange-600">{pendingReports}</div>
                    <p className="text-xs text-slate-500 mt-1">
                        Signalements à traiter
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                        Traités
                    </CardTitle>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-600">{reviewedReports}</div>
                    <p className="text-xs text-slate-500 mt-1">
                        Signalements résolus
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};
