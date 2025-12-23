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

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                {actionType === 'require-edit' ? (
                    <>
                        <DialogHeader>
                            <DialogTitle>Forcer la modification du profil</DialogTitle>
                            <DialogDescription>
                                L'utilisateur <strong>{report.name} {report.lastname}</strong> (@{report.username})
                                sera obligé de modifier son profil au prochain login.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-slate-600 mb-2">
                                    Score de toxicité : <strong className="text-red-600">
                                        {(report.toxicity_score * 100).toFixed(1)}%
                                    </strong>
                                </p>
                                <p className="text-sm text-slate-600">
                                    Contenu : <em>"{report.analyzed_content}"</em>
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="reason"
                                    className="block text-sm font-medium text-slate-700 mb-1"
                                >
                                    Raison (optionnelle)
                                </label>
                                <textarea
                                    id="reason"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    rows={3}
                                    placeholder="Expliquez pourquoi cette modification est nécessaire..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                                <p className="text-xs text-slate-500 mt-1">
                                    Si vide, un message par défaut sera utilisé.
                                </p>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                                Annuler
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-orange-600 hover:bg-orange-700"
                            >
                                {isSubmitting ? 'Traitement...' : 'Forcer la modification'}
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Ignorer le signalement</DialogTitle>
                            <DialogDescription>
                                Le signalement de <strong>{report.name} {report.lastname}</strong> (@{report.username})
                                sera marqué comme ignoré.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-slate-600 mb-2">
                                    Score de toxicité : <strong>
                                        {(report.toxicity_score * 100).toFixed(1)}%
                                    </strong>
                                </p>
                                <p className="text-sm text-slate-600">
                                    Contenu : <em>"{report.analyzed_content}"</em>
                                </p>
                            </div>

                            <div>
                                <label
                                    htmlFor="adminNotes"
                                    className="block text-sm font-medium text-slate-700 mb-1"
                                >
                                    Notes administrateur (optionnelles)
                                </label>
                                <textarea
                                    id="adminNotes"
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    rows={3}
                                    placeholder="Expliquez pourquoi ce signalement est ignoré..."
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
                                Annuler
                            </Button>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="bg-gray-600 hover:bg-gray-700"
                            >
                                {isSubmitting ? 'Traitement...' : 'Ignorer le signalement'}
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
};
