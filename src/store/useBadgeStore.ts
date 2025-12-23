import {create} from "zustand";
import type {Badge} from "@/domain/interfaces/Badge.ts";
import {BadgeApi} from "@/api/badgeService.ts";

interface BadgeState {
    badges: Badge[];
    isLoading: boolean;
    error: string | null;

    fetchUserBadges: (idUser: string) => Promise<Badge[]>;
    fetchFavoriteBadges: (idUser: string) => Promise<Badge[]>;
    toggleFavoriteBadge: (idUser: string, idBadge: number, isFavorite: boolean) => Promise<boolean>; // ← Ajoute ici
    fetchAllBadges: () => Promise<void>;
    addBadge: (badge: Badge) => Promise<Badge | null>;
    linkBadgeToUser: (idUser: string, idBadge: number) => Promise<boolean>;
    updateBadge: (idBadge: number, badge: Badge) => Promise<boolean>;
    deleteBadge: (idBadge: number) => Promise<boolean>;
    uploadBadgeImage: (badge: Badge, file: File) => Promise<string | null>;
    getUrlBadge: (avatarImgPath: string) => Promise<string | null>;
}

export const useBadgeStore = create<BadgeState>((set, get) => ({
    badges: [],
    isLoading: false,
    error: null,

    fetchAllBadges: async () => {
        set({ isLoading: true, error: null });
        try {
            const badges: Badge[] = await BadgeApi.fetchAllBadges();
            set({ badges, isLoading: false });

        } catch (e) {
            console.error("Erreur fetchAllBadges:", e);
            set({
                isLoading: false,
                error: "Impossible de charger les badges",
            });
        }
    },

    fetchUserBadges: async (idUser) => {
        set({ isLoading: true, error: null });
        try {
            const badges = await BadgeApi.fetchUserBadges(idUser);
            set({ badges, isLoading: false });
            return badges;
        } catch (e) {
            console.error("Erreur fetchUserBadges:", e);
            set({
                isLoading: false,
                error: "Impossible de charger les badges",
            });
            return [];
        }
    },

    addBadge: async (badge) => {
        set({ isLoading: true, error: null });

        const createdBadge = await BadgeApi.addBadge(badge);

        if (!createdBadge) {
            set({
                isLoading: false,
                error: "Erreur lors de l'ajout du badge",
            });
            return null;
        }

        set((state) => ({
            badges: [createdBadge, ...state.badges],
            isLoading: false,
        }));

        return createdBadge;
    },

    fetchFavoriteBadges: async (idUser) => {
        set({ isLoading: true, error: null });
        try {
            const badges = await BadgeApi.fetchFavoriteBadges(idUser);
            set({ isLoading: false });
            return badges;
        } catch (e) {
            console.error("Erreur fetchFavoriteBadges:", e);
            set({
                isLoading: false,
                error: "Impossible de charger les badges favoris",
            });
            return [];
        }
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

        get().fetchUserBadges(idUser);

        set({ isLoading: false });
        return true;
    },

    updateBadge: async (idBadge, newBadge) => {
        set({ isLoading: true, error: null });

        const success = await BadgeApi.updateBadge(idBadge, newBadge);
        if (!success) {
            set({
                isLoading: false,
                error: "Erreur lors de la mise à jour du badge",
            });
            return false;
        }

        // Met à jour les badges, pour éviter de fetch et faire un appel réseau
        set((state) => ({
            badges: state.badges.map((b) => b.idBadge === idBadge ? { ...b, ...newBadge } : b), isLoading: false,
        }));

        return true;
    },

    toggleFavoriteBadge: async (idUser, idBadge, isFavorite) => {
        set({ isLoading: true, error: null });
        try {
            const success = await BadgeApi.toggleFavoriteBadge(idUser, idBadge, isFavorite);
            if (!success) {
                set({
                    isLoading: false,
                    error: "Erreur lors de la mise à jour du favori",
                });
                return false;
            }

            set({ isLoading: false });
            return true;
        } catch (e) {
            console.error("Erreur toggleFavoriteBadge:", e);
            set({
                isLoading: false,
                error: "Impossible de mettre à jour le favori",
            });
            return false;
        }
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

        // Met à jour les badges, pour éviter de fetch et faire un appel réseau
        set((state) => ({
            badges: state.badges.filter((b) => b.idBadge !== idBadge), isLoading: false,
        }));

        return true;
    },

    uploadBadgeImage: async (badge, file) => {
        if (!file) return null;

        const filePath = await BadgeApi.uploadBadgeImage(badge, file);

        if (!filePath) {
            set({ error: "Erreur lors de l'upload de l'image du badge" });
            return null;
        }

        return filePath;
    },


    getUrlBadge: async (badgeAvatar: string): Promise<string | null> => {
        try {
            const url = await BadgeApi.getBadgeUrl(badgeAvatar);
            return url || null;
        } catch (e) {
            console.error("Erreur getUrlBadge dans store :", e);
            return null;
        }
    },

}));
