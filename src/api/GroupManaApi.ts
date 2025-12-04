import type {DashboardStats} from "@/domain/interfaces/AdminInterfaces.ts";


export async function fetchGroupSummary(){
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response =  await fetch(`${supaUrl}/functions/v1/group-mana`, {
        method: 'GET',
        headers: {

            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    })

   return await response.json();
}

export async function fetchGroupDetail(id: number){
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response =  await fetch(`${supaUrl}/functions/v1/group-mana?${id}`, {
        method: 'GET',
        headers: {

            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    })

    const result = await response.json();
    return result.stats as DashboardStats;
}
