import {create} from "zustand"
import type {CategoryData} from "@/domain/CategoryData.ts";
import {CategoryService} from "@/domain/CategoryService.ts";

interface UserStatState {
    data: [],
    loading: boolean,
    error: string | null,
    fetchUserStateData: () => Promise<void>,

}

interface UserSoftInfoState {
    data : [],
    loading: boolean,
    error: string | null,
    fetchUserSoftDetailData: () => Promise<void>,
}

interface UserFullDetailState {
    data : [],
    loading: boolean,
    error: string | null,
    fetchUserFullDetailData: (userId: string) => Promise<void>,
}

export const useUserStatStore = create<UserStatState>((set => ({
    data:[],
    loading: false,
    error: null,

    fetchUserStateData: async ()=>{
        set({loading: true, error: null})
        try {
            const results = await /*something*/;
            set({ data: results, loading: false });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des stats users :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },
})))

export const useUserSoftDetailStore = create<UserSoftInfoState>((set => ({
    data:[],
    loading: false,
    error: null,
    fetchUserSoftDetailData: async ()=>{
        set({loading: true, error: null})
        try {
            const results = await /*something*/;
            set({ data: results, loading: false });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des stats users :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },
})))

export const useUserFullDetailStore = create<UserFullDetailState>((set => ({
    data:[],
    loading: false,
    error: null,
    fetchUserFullDetailData: async (userId: string)=>{
        set({loading: true, error: null})
        try {
            const results = await /*something*/;
            set({ data: results, loading: false });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des stats users :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },
})))