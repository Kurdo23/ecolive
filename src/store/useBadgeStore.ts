import { create } from "zustand";
import type { Badge } from "@/domain/interfaces/Badge.ts";
import { BadgeApi } from "@/api/badgeService.ts";

interface BadgeState {
    badges: Badge[];
    isLoading: boolean;
    error: string | null;

    fetchUserBadges: (idUser: string) => void;
    addBadge: (badge: Badge) => Promise<boolean>;
    linkBadgeToUser: (idUser: string, idBadge: string) => Promise<boolean>;
    updateBadge: (idBadge: string,badge: { name?: string; description?: string; idChallenge?: string; badgeDate?: string; } ) => Promise<boolean>;
    deleteBadge: (idBadge: string) => Promise<boolean>;
}

export const useBadgeStore = create<BadgeState>((set, get) => ({
    badges: [],
    isLoading: false,
    error: null,

    fetchUserBadges: async (idUser) => {
        set({ isLoading: true, error: null });
        try {
            const badges: Badge[] = await BadgeApi.fetchUserBadges(idUser);
            set({ badges: badges, isLoading: false });
        } catch (e) {
            console.error("Erreur fetchUserBadges:", e);
            set({
                isLoading: false,
                error: "Impossible de charger les badges",
            });
        }
    },

    addBadge: async (badge) => {
        set({ isLoading: true, error: null });

        const success = await BadgeApi.addBadge(badge);
        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors de l'ajout du badge",
            });
            return false;
        }

        set({ isLoading: false });
        return true;
    },

    linkBadgeToUser: async (idUser, idBadge) => {
        set({ isLoading: true, error: null });

        const success = await BadgeApi.linkBadgeToUser(idUser, idBadge);
        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors du lien badge/utilisateur",
            });
            return false;
        }

        await get().fetchUserBadges(idUser);

        set({ isLoading: false });
        return true;
    },

    updateBadge: async (idBadge, payload) => {
        set({ isLoading: true, error: null });

        const success = await BadgeApi.updateBadge(idBadge, payload);
        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors de la mise à jour du badge",
            });
            return false;
        }

        // Met à jour les badges de l'utilisateur , pour éviter de fetch et faire un appel réseau
        set((state) => ({
            badges: state.badges.map((b) => b.idBadge === idBadge ? { ...b, ...payload } : b), isLoading: false,
        }));

        return true;
    },

    deleteBadge: async (idBadge) => {
        set({ isLoading: true, error: null });

        const success = await BadgeApi.deleteBadge(idBadge);
        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors de la suppression du badge",
            });
            return false;
        }

        // Met à jour les badges de l'utilisateur , pour éviter de fetch et faire un appel réseau
        set((state) => ({
            badges: state.badges.filter((b) => b.idBadge !== idBadge), isLoading: false,
        }));

        return true;
    },
}));
