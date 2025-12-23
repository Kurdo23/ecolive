import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Edit, XCircle } from 'lucide-react';
import type { UserReport } from '@/domain/interfaces/UserReport.ts';

interface ReportListItemProps {
    report: UserReport;
    onRequireEdit: () => void;
    onDismiss: () => void;
}

/**
 * Composant affichant un item de signalement dans la liste
 */
export const ReportListItem: React.FC<ReportListItemProps> = ({
    report,
    onRequireEdit,
    onDismiss
}) => {
    const getStatusBadge = () => {
        switch (report.status) {
            case 'pending':
                return <Badge className="bg-orange-100 text-orange-800 border-orange-300">En attente</Badge>;
            case 'reviewed':
                return <Badge className="bg-green-100 text-green-800 border-green-300">Traité</Badge>;
            case 'dismissed':
                return <Badge className="bg-gray-100 text-gray-800 border-gray-300">Ignoré</Badge>;
        }
    };

    const getSeverityColor = (score: number) => {
        if (score >= 0.95) return 'text-red-600 font-bold';
        if (score >= 0.85) return 'text-orange-600 font-semibold';
        return 'text-yellow-600';
    };

    const getScoreLabel = (score: number) => {
        return (score * 100).toFixed(1) + '%';
    };

    return (
        <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
            <div className="flex items-start gap-4 flex-1">
                <AlertTriangle className={`h-6 w-6 mt-1 ${getSeverityColor(report.toxicity_score)}`} />

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-semibold text-slate-900">
                            {report.name} {report.lastname} (@{report.username})
                        </h3>
                        {getStatusBadge()}
                    </div>

                    <p className="text-sm text-slate-600 mb-2 italic">
                        "{report.analyzed_content}"
                    </p>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        <span className={getSeverityColor(report.toxicity_score)}>
                            Toxicité : {getScoreLabel(report.toxicity_score)}
                        </span>
                        {report.severe_toxicity_score !== undefined && report.severe_toxicity_score > 0.5 && (
                            <span className="text-red-700">
                                Toxicité sévère : {getScoreLabel(report.severe_toxicity_score)}
                            </span>
                        )}
                        {report.identity_attack_score !== undefined && report.identity_attack_score > 0.5 && (
                            <span className="text-purple-700">
                                Attaque identité : {getScoreLabel(report.identity_attack_score)}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-4 text-xs text-slate-500 mt-2">
                        <span>
                            Signalé le {new Date(report.created_at).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                            })}
                        </span>
                        {report.user?.email && (
                            <span>Email : {report.user.email}</span>
                        )}
                    </div>
                </div>
            </div>

            {report.status === 'pending' && (
                <div className="flex gap-2 ml-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onRequireEdit}
                        className="hover:bg-orange-50 hover:text-orange-600 hover:border-orange-600"
                    >
                        <Edit className="h-4 w-4 mr-2" />
                        Forcer modification
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onDismiss}
                        className="hover:bg-gray-50 hover:text-gray-600 hover:border-gray-600"
                    >
                        <XCircle className="h-4 w-4 mr-2" />
                        Ignorer
                    </Button>
                </div>
            )}
        </div>
    );
};
