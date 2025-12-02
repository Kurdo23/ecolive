import type {DashboardStats} from "@/domain/AdminInterfaces.ts";

export async function fetchBoardStat(){
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response =  await fetch(`${supaUrl}/functions/v1/general-info-admin`, {
        method: 'GET',
        headers: {

            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    })

    const result = await response.json();
    return result.stats as DashboardStats;
}
export const fetchAdminDashboardStats = async () => {
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response =  await fetch(`${supaUrl}/functions/v1/general-info-admin`, {
        method: 'GET',
        headers: {

            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    })
    console.log(response);
    return response.json();
}