import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, XCircle, User, MessageSquare, Shield, AlertCircle } from 'lucide-react';
import type { UserReport } from '@/domain/interfaces/UserReport.ts';

interface ReportActionDialogProps {
    report: UserReport | null;
    actionType: 'require-edit' | 'dismiss' | null;
    isOpen: boolean;
    onClose: () => void;
    onRequireEdit: (reason: string) => Promise<void>;
    onDismiss: (notes?: string) => Promise<void>;
}

/**
 * Dialog pour les actions admin sur les signalements
 */
export const ReportActionDialog: React.FC<ReportActionDialogProps> = ({
    report,
    actionType,
    isOpen,
    onClose,
    onRequireEdit,
    onDismiss
}) => {
    const [reason, setReason] = useState('');
    const [adminNotes, setAdminNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!report) return;

        setIsSubmitting(true);

        try {
            if (actionType === 'require-edit') {
                const finalReason = reason.trim() ||
                    `Contenu de profil inapproprié : score de toxicité de ${(report.toxicity_score * 100).toFixed(1)}%`;
                await onRequireEdit(finalReason);
            } else if (actionType === 'dismiss') {
                await onDismiss(adminNotes.trim() || undefined);
            }

            // Réinitialiser les champs
            setReason('');
            setAdminNotes('');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!report || !actionType) return null;

    // Déterminer la couleur du badge selon le score de toxicité
    const getToxicityBadgeVariant = (score: number) => {
        if (score >= 0.8) return 'destructive';
        if (score >= 0.5) return 'default';
        return 'secondary';
    };

    const toxicityScore = (report.toxicity_score * 100).toFixed(1);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden bg-white">
                {actionType === 'require-edit' ? (
                    <>
                        <DialogHeader className="px-6 pt-6 pb-4 bg-gradient-to-br from-orange-50 to-red-50 border-b">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 p-2 bg-orange-100 rounded-lg">
                                    <AlertTriangle className="h-5 w-5 text-orange-600" />
                                </div>
                                <div className="flex-1">
                                    <DialogTitle className="text-xl font-semibold text-slate-900">
                                        Forcer la modification du profil
                                    </DialogTitle>
                                    <DialogDescription className="mt-1.5 text-slate-600">
                                        L'utilisateur sera obligé de modifier son profil au prochain login.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="px-6 py-5 space-y-5">
                            {/* Informations utilisateur */}
                            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="p-2 bg-white rounded-full">
                                    <User className="h-5 w-5 text-slate-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-900 truncate">
                                        {report.name} {report.lastname}
                                    </p>
                                    <p className="text-sm text-slate-500">@{report.username}</p>
                                </div>
                            </div>

                            {/* Score de toxicité */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-slate-600" />
                                        <span className="text-sm font-medium text-slate-700">
                                            Score de toxicité
                                        </span>
                                    </div>
                                    <Badge
                                        variant={getToxicityBadgeVariant(report.toxicity_score)}
                                        className="text-base font-bold px-3 py-1"
                                    >
                                        {toxicityScore}%
                                    </Badge>
                                </div>
                                {/* Barre de progression */}
                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all ${
                                            report.toxicity_score >= 0.8 ? 'bg-red-600' :
                                            report.toxicity_score >= 0.5 ? 'bg-orange-500' : 'bg-yellow-500'
                                        }`}
                                        style={{ width: `${toxicityScore}%` }}
                                    />
                                </div>
                            </div>

                            {/* Contenu analysé */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-slate-600" />
                                    <span className="text-sm font-medium text-slate-700">
                                        Contenu signalé
                                    </span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <p className="text-sm text-slate-700 italic">
                                        "{report.analyzed_content}"
                                    </p>
                                </div>
                            </div>

                            {/* Raison */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="reason"
                                    className="flex items-center gap-2 text-sm font-medium text-slate-700"
                                >
                                    <AlertCircle className="h-4 w-4" />
                                    Raison de la modification (optionnelle)
                                </label>
                                <textarea
                                    id="reason"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    rows={3}
                                    placeholder="Expliquez pourquoi cette modification est nécessaire..."
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all resize-none text-sm"
                                />
                                <p className="text-xs text-slate-500 flex items-center gap-1">
                                    <AlertCircle className="h-3 w-3" />
                                    Si vide, un message par défaut sera utilisé.
                                </p>
                            </div>
                        </div>

                        <DialogFooter className="px-6 py-4 bg-slate-50 border-t gap-2">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="min-w-[100px]"
                            >
                                Annuler
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-orange-600 hover:bg-orange-700 min-w-[180px] gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Traitement...
                                    </>
                                ) : (
                                    <>
                                        <AlertTriangle className="h-4 w-4" />
                                        Forcer la modification
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader className="px-6 pt-6 pb-4 bg-gradient-to-br from-slate-50 to-slate-100 border-b">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 p-2 bg-slate-200 rounded-lg">
                                    <XCircle className="h-5 w-5 text-slate-600" />
                                </div>
                                <div className="flex-1">
                                    <DialogTitle className="text-xl font-semibold text-slate-900">
                                        Ignorer le signalement
                                    </DialogTitle>
                                    <DialogDescription className="mt-1.5 text-slate-600">
                                        Le signalement sera marqué comme ignoré et archivé.
                                    </DialogDescription>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="px-6 py-5 space-y-5">
                            {/* Informations utilisateur */}
                            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="p-2 bg-white rounded-full">
                                    <User className="h-5 w-5 text-slate-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-slate-900 truncate">
                                        {report.name} {report.lastname}
                                    </p>
                                    <p className="text-sm text-slate-500">@{report.username}</p>
                                </div>
                            </div>

                            {/* Score de toxicité */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Shield className="h-4 w-4 text-slate-600" />
                                        <span className="text-sm font-medium text-slate-700">
                                            Score de toxicité
                                        </span>
                                    </div>
                                    <Badge
                                        variant={getToxicityBadgeVariant(report.toxicity_score)}
                                        className="text-base font-bold px-3 py-1"
                                    >
                                        {toxicityScore}%
                                    </Badge>
                                </div>
                                {/* Barre de progression */}
                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all ${
                                            report.toxicity_score >= 0.8 ? 'bg-red-600' :
                                            report.toxicity_score >= 0.5 ? 'bg-orange-500' : 'bg-yellow-500'
                                        }`}
                                        style={{ width: `${toxicityScore}%` }}
                                    />
                                </div>
                            </div>

                            {/* Contenu analysé */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-slate-600" />
                                    <span className="text-sm font-medium text-slate-700">
                                        Contenu signalé
                                    </span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <p className="text-sm text-slate-700 italic">
                                        "{report.analyzed_content}"
                                    </p>
                                </div>
                            </div>

                            {/* Notes administrateur */}
                            <div className="space-y-2">
                                <label
                                    htmlFor="adminNotes"
                                    className="flex items-center gap-2 text-sm font-medium text-slate-700"
                                >
                                    <MessageSquare className="h-4 w-4" />
                                    Notes administrateur (optionnelles)
                                </label>
                                <textarea
                                    id="adminNotes"
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    rows={3}
                                    placeholder="Expliquez pourquoi ce signalement est ignoré..."
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all resize-none text-sm"
                                />
                            </div>
                        </div>

                        <DialogFooter className="px-6 py-4 bg-slate-50 border-t gap-2">
                            <Button
                                variant="outline"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="min-w-[100px]"
                            >
                                Annuler
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-slate-600 hover:bg-slate-700 min-w-[180px] gap-2"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Traitement...
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-4 w-4" />
                                        Ignorer le signalement
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};
