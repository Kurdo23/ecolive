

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

export async function fetchGroupDetail(idGroup: number) {
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response = await fetch(`${supaUrl}/functions/v1/group-mana/${idGroup}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success || !data.group) {
        throw new Error(data.error || 'Groupe non trouvé');
    }

    return data;
}


export async function softDeleteGroup(idGroup: number) {
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response = await fetch(`${supaUrl}/functions/v1/group-mana/${idGroup}`, {
        method: 'PUT',
        headers: {
            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.error || 'Erreur lors de la mise à jour');
    }

    return data.data;
}

/**
 * Suppression permanente d'un groupe
 */
export async function deleteGroup(idGroup: number) {
    const supaUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKye = import.meta.env.VITE_SUPABASE_ANON_KEY;
    const response = await fetch(`${supaUrl}/functions/v1/group-mana//${idGroup}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${supabaseAnonKye}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.error || 'Erreur lors de la suppression');
    }

    return data.data;
}
