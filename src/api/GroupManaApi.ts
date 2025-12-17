import type {DashboardStats} from "@/domain/interfaces/AdminInterfaces.ts";


export async function fetchGroupSummary(page:number = 1, pageSize: number = 20, searchTerm?: string){
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(searchTerm && {search: searchTerm})
    });
    const response =  await fetch(`${supaUrl}/functions/v1/group-mana?${params}`, {
        method: 'GET',
        headers: {

            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    })

    if(!response.ok){
        throw new Error(`Erreur HTTP: ${response.status}`);
    }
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
