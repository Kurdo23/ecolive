import { create } from "zustand";
import { fetchGroups, fetchGroupById } from "@/api/groups";
import type{ Group } from "@/domain/groups/Group";
import type{ GroupWithRelations } from "@/domain/groups/GroupWithRelations";
import type{ MembershipStatus } from "@/domain/groups/MembershipStatus";

interface GroupState {
    list: Group[];
    selectedGroup: GroupWithRelations | null;
    loadingList: boolean;
    loadingSelected: boolean;
    error: string | null;
    membershipStatus: MembershipStatus;
    loadGroups: () => Promise<void>;
    loadGroupById: (idGroup: number) => Promise<void>;
    setMembershipStatus: (status: MembershipStatus) => void;
    reset: () => void;
}

export const useGroupStore = create<GroupState>((set) => ({
    list: [],
    selectedGroup: null,
    loadingList: false,
    loadingSelected: false,
    error: null,
    membershipStatus: "none",

    loadGroups: async () => {
        set({ loadingList: true, error: null });
        try {
            const groups = await fetchGroups();
            set({ list: groups, loadingList: false });
        } catch (err: any) {
            set({
                error: err?.message ?? "Erreur lors du chargement des communautés",
                loadingList: false,
            });
        }
    },

    loadGroupById: async (idGroup: number) => {
        set({ loadingSelected: true, error: null });
        try {
            const group = await fetchGroupById(idGroup);
            set({ selectedGroup: group, loadingSelected: false });
        } catch (err: any) {
            set({
                error: err?.message ?? "Erreur lors du chargement de la communauté",
                loadingSelected: false,
            });
        }
    },

    setMembershipStatus: (status: MembershipStatus) => set({ membershipStatus: status }),

    reset: () =>
        set({
            list: [],
            selectedGroup: null,
            loadingList: false,
            loadingSelected: false,
            error: null,
            membershipStatus: "none",
        }),
}));
