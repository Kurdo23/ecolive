import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useReportStore } from '@/store/useReportStore.ts';
import { ReportStatsCards } from '@/components/Admin/Reports/ReportStatsCards.tsx';
import { ReportSearchBar } from '@/components/Admin/Reports/ReportSearchBar.tsx';
import { ReportListItem } from '@/components/Admin/Reports/ReportListItem.tsx';
import { ReportActionDialog } from '@/components/Admin/Reports/ReportActionDialog.tsx';
import { PaginationControls } from '@/components/Admin/PaginationControls.tsx';
import { AlertMessages } from '@/components/Admin/AlertMessages.tsx';
import type { UserReport } from '@/domain/interfaces/UserReport.ts';
import { toast } from 'sonner';

/**
 * Page de gestion des signalements utilisateur pour les admins
 */
const AdminReportsPage: React.FC = () => {
    const { reports, isLoading, fetchReports, requireProfileEdit, dismissReport } = useReportStore();

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'reviewed' | 'dismissed'>('pending');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedReport, setSelectedReport] = useState<UserReport | null>(null);
    const [actionType, setActionType] = useState<'require-edit' | 'dismiss' | null>(null);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const ITEMS_PER_PAGE = 20;

    // Charger les signalements au montage
    useEffect(() => {
        fetchReports(filterStatus);
    }, [fetchReports, filterStatus]);

    // Filtrage et pagination
    const filteredReports = reports.filter(report => {
        const matchesSearch =
            report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            report.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesSearch;
    });

    const totalPages = Math.ceil(filteredReports.length / ITEMS_PER_PAGE);
    const currentReports = filteredReports.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const handleRequireEdit = async (reason: string) => {
        if (!selectedReport) return;

        const success = await requireProfileEdit(selectedReport.id, reason);
        if (success) {
            setSuccessMessage(`Modification de profil requise pour ${selectedReport.username || selectedReport.name}`);
            toast.success('Modification de profil requise');
            setActionType(null);
            setSelectedReport(null);
        } else {
            setErrorMessage('Erreur lors de la demande de modification');
            toast.error('Erreur lors de la demande de modification');
        }
    };

    const handleDismiss = async (notes?: string) => {
        if (!selectedReport) return;

        const success = await dismissReport(selectedReport.id, notes);
        if (success) {
            setSuccessMessage(`Signalement de ${selectedReport.username || selectedReport.name} ignoré`);
            toast.success('Signalement ignoré');
            setActionType(null);
            setSelectedReport(null);
        } else {
            setErrorMessage('Erreur lors de l\'ignorage du signalement');
            toast.error('Erreur lors de l\'ignorage du signalement');
        }
    };

    const handleDismissDirect = async (report: UserReport) => {
        const success = await dismissReport(report.id);
        if (success) {
            setSuccessMessage(`Signalement de ${report.username || report.name} ignoré`);
            toast.success('Signalement ignoré');
        } else {
            setErrorMessage('Erreur lors de l\'ignorage du signalement');
            toast.error('Erreur lors de l\'ignorage du signalement');
        }
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const pendingCount = reports.filter(r => r.status === 'pending').length;
    const reviewedCount = reports.filter(r => r.status === 'reviewed').length;

    if (isLoading && reports.length === 0) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* En-tête */}
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900">Signalements utilisateurs</h1>
                    <p className="text-slate-600">
                        Gérez les signalements générés par l'analyse automatique de contenu
                    </p>
                </div>

                {/* Messages d'alerte */}
                <AlertMessages
                    successMessage={successMessage}
                    errorMessage={errorMessage}
                />

                {/* Cartes de statistiques */}
                <ReportStatsCards
                    totalReports={reports.length}
                    pendingReports={pendingCount}
                    reviewedReports={reviewedCount}
                />

                {/* Barre de recherche et filtres */}
                <ReportSearchBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    filterStatus={filterStatus}
                    onFilterChange={(value) => {
                        setFilterStatus(value);
                        setCurrentPage(1);
                    }}
                />

                {/* Liste des signalements */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Signalements ({filteredReports.length})
                        </CardTitle>
                        <CardDescription>
                            {currentPage > 0 && totalPages > 0 && (
                                <>Page {currentPage} sur {totalPages}</>
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {currentReports.length === 0 ? (
                            <div className="text-center py-12 text-slate-500">
                                <p className="text-lg font-medium">Aucun signalement trouvé</p>
                                <p className="text-sm mt-2">
                                    {filterStatus !== 'all'
                                        ? 'Essayez de changer les filtres'
                                        : 'Les nouveaux signalements apparaîtront ici'}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {currentReports.map(report => (
                                    <ReportListItem
                                        key={report.id}
                                        report={report}
                                        onRequireEdit={() => {
                                            setSelectedReport(report);
                                            setActionType('require-edit');
                                        }}
                                        onDismiss={() => handleDismissDirect(report)}
                                    />
                                ))}
                            </div>
                        )}

                        {totalPages > 1 && (
                            <div className="mt-6">
                                <PaginationControls
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={handlePageChange}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Dialog d'actions */}
                <ReportActionDialog
                    report={selectedReport}
                    actionType={actionType}
                    isOpen={actionType !== null}
                    onClose={() => {
                        setActionType(null);
                        setSelectedReport(null);
                    }}
                    onRequireEdit={handleRequireEdit}
                    onDismiss={handleDismiss}
                />
            </div>
        </div>
    );
};

export default AdminReportsPage;
