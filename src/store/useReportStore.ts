import { create } from "zustand";
import type { UserReport } from "@/domain/interfaces/UserReport.ts";
import * as ReportApi from "@/api/reportService.ts";

/**
 * Interface pour le state du store de signalements
 */
interface ReportState {
    reports: UserReport[];
    isLoading: boolean;
    error: string | null;

    fetchReports: (status?: 'pending' | 'reviewed' | 'dismissed' | 'all') => Promise<void>;
    requireProfileEdit: (reportId: string, reason: string) => Promise<boolean>;
    dismissReport: (reportId: string, adminNotes?: string) => Promise<boolean>;
}

/**
 * Store Zustand pour la gestion des signalements utilisateur
 */
export const useReportStore = create<ReportState>((set, get) => ({
    reports: [],
    isLoading: false,
    error: null,

    /**
     * Récupère les signalements depuis l'API
     * @param status - Filtre par status (pending, reviewed, dismissed, all)
     */
    fetchReports: async (status = 'pending') => {
        set({ isLoading: true, error: null });
        try {
            const reports = await ReportApi.fetchUserReports(status);
            set({ reports, isLoading: false });
        } catch (error) {
            set({
                error: error instanceof Error ? error.message : "Erreur inconnue",
                isLoading: false
            });
        }
    },

    /**
     * Force la modification du profil d'un utilisateur signalé
     * @param reportId - ID du signalement
     * @param reason - Raison de la demande de modification
     * @returns true si succès, false sinon
     */
    requireProfileEdit: async (reportId, reason) => {
        try {
            await ReportApi.requireProfileEdit(reportId, reason);

            // Mettre à jour le report localement
            const reports = get().reports;
            set({
                reports: reports.map(r =>
                    r.id === reportId
                        ? {
                            ...r,
                            status: 'reviewed' as const,
                            reviewed_at: new Date().toISOString()
                        }
                        : r
                ),
                error: null
            });

            return true;
        } catch (error) {
            set({ error: error instanceof Error ? error.message : "Erreur" });
            return false;
        }
    },

    /**
     * Ignore un signalement (marque comme non pertinent)
     * @param reportId - ID du signalement
     * @param adminNotes - Notes administrateur optionnelles
     * @returns true si succès, false sinon
     */
    dismissReport: async (reportId, adminNotes) => {
        try {
            await ReportApi.dismissReport(reportId, adminNotes);

            // Mettre à jour le report localement
            const reports = get().reports;
            set({
                reports: reports.map(r =>
                    r.id === reportId
                        ? {
                            ...r,
                            status: 'dismissed' as const,
                            admin_notes: adminNotes
                        }
                        : r
                ),
                error: null
            });

            return true;
        } catch (error) {
            set({ error: error instanceof Error ? error.message : "Erreur" });
            return false;
        }
    },
}));
