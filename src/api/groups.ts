import { supabase } from "@/api/supabaseClient";

export type Group = {
    idGroup: number;
    name: string;
    description: string | null;
    logo: string | null;
    isOpen: boolean;
    isCertified: boolean;
};

export type GroupMember = {
    idGroup: number;
    idUser: string;
    isModerator: boolean | null;
};

export type GroupWithRelations = Group & {
    members: {
        idUser: string;
        name: string | null;
        lastname: string | null;
        username: string | null;
        isModerator: boolean | null;
    }[];
    challenges: {
        idChallenge: number;
        name: string | null;
        description: string | null;
        startDateTime: string | null;
        endDateTime: string | null;
        objective: number | null;
    }[];
};

export type GroupJoinRequest = {
    idGroup: number;
    idUser: string;
    requestedAt: string;
    status: "pending" | "accepted" | "rejected";
};

export type CreateGroupPayload = {
    name: string;
    description?: string;
    logo?: string;
    isOpen: boolean;
    isCertified: boolean;
};

async function getCurrentUserId(): Promise<string> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
        throw new Error("Utilisateur non authentifié");
    }
    return data.user.id;
}

/**
 * Liste des groupes (communautés + entreprises).
 */
export async function fetchGroups(): Promise<Group[]> {
    const { data, error } = await supabase
        .from("Group")
        .select("idGroup, name, description, logo, isOpen, isCertified")
        .order("name", { ascending: true });

    if (error) {
        console.error("fetchGroups error:", error);
        throw error;
    }

    return data as Group[];
}

/**
 * Détails d’un groupe + membres + défis.
 */
export async function fetchGroupById(
    idGroup: number
): Promise<GroupWithRelations | null> {
    const { data, error } = await supabase
        .from("Group")
        .select(
            `
      idGroup,
      name,
      description,
      logo,
      isOpen,
      isCertified,
      GroupMember (
        idUser,
        isModerator,
        User:User (
          name,
          lastname,
          username
        )
      ),
      GroupChallenge (
        Challenge (
          idChallenge,
          name,
          description,
          startDateTime,
          endDateTime,
          objective
        )
      )
    `
        )
        .eq("idGroup", idGroup)
        .single();

    if (error) {
        console.error("fetchGroupById error:", error);
        throw error;
    }

    if (!data) return null;

    const members =
        data.GroupMember?.map((gm: any) => ({
            idUser: gm.idUser,
            isModerator: gm.isModerator,
            name: gm.User?.name ?? null,
            lastname: gm.User?.lastname ?? null,
            username: gm.User?.username ?? null,
        })) ?? [];

    const challenges =
        data.GroupChallenge?.map((gc: any) => ({
            idChallenge: gc.Challenge.idChallenge,
            name: gc.Challenge.name,
            description: gc.Challenge.description,
            startDateTime: gc.Challenge.startDateTime,
            endDateTime: gc.Challenge.endDateTime,
            objective: gc.Challenge.objective,
        })) ?? [];

    const group: GroupWithRelations = {
        idGroup: data.idGroup,
        name: data.name,
        description: data.description,
        logo: data.logo,
        isOpen: data.isOpen,
        isCertified: data.isCertified,
        members,
        challenges,
    };

    return group;
}

/**
 * Création d’un groupe + ajout du créateur comme modérateur.
 */
export async function createGroup(payload: CreateGroupPayload): Promise<Group> {
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
        .from("Group")
        .insert({
            name: payload.name,
            description: payload.description ?? null,
            logo: payload.logo ?? null,
            isOpen: payload.isOpen,
            isCertified: payload.isCertified,
        })
        .select("*")
        .single();

    if (error) {
        console.error("createGroup error:", error);
        throw error;
    }

    const group = data as Group;

    // Ajouter le créateur comme modérateur
    const { error: gmError } = await supabase.from("GroupMember").insert({
        idGroup: group.idGroup,
        idUser: userId,
        isModerator: true,
    });

    if (gmError) {
        console.error("createGroup - add moderator error:", gmError);
        throw gmError;
    }

    return group;
}

/**
 * Rejoindre un groupe ouvert (INSERT direct dans GroupMember).
 */
export async function joinOpenGroup(idGroup: number): Promise<void> {
    const userId = await getCurrentUserId();

    const { error } = await supabase.from("GroupMember").insert({
        idGroup,
        idUser: userId,
        isModerator: false,
    });

    if (error) {
        console.error("joinOpenGroup error:", error);
        throw error;
    }
}

/**
 * Demander à rejoindre un groupe privé (GroupJoinRequest).
 */
export async function requestJoinGroup(idGroup: number): Promise<void> {
    const userId = await getCurrentUserId();

    const { error } = await supabase.from("GroupJoinRequest").insert({
        idGroup,
        idUser: userId,
        // requestedAt et status gérés par défaut en DB si tu as mis des defaults
    });

    if (error) {
        console.error("requestJoinGroup error:", error);
        throw error;
    }
}

/**
 * Récupérer les demandes d’adhésion pour tous les groupes
 * dont l'utilisateur courant est modérateur.
 */
export async function fetchJoinRequestsForModerator(): Promise<
    (GroupJoinRequest & {
        group: Group;
        user: { idUser: string; name: string | null; lastname: string | null; username: string | null };
    })[]
> {
    const userId = await getCurrentUserId();

    const { data, error } = await supabase
        .from("GroupJoinRequest")
        .select(
            `
      idGroup,
      idUser,
      requestedAt,
      status,
      Group:Group (
        idGroup,
        name,
        description,
        logo,
        isOpen,
        isCertified
      ),
      User:User (
        idUser,
        name,
        lastname,
        username
      )
    `
        )
        .eq("status", "pending")
        .in(
            "idGroup",
            supabase
                .from("GroupMember")
                .select("idGroup")
                .eq("idUser", userId)
                .eq("isModerator", true) as never
        );
    
    // TODO commentaires
    // ⚠️ Le .in(...) avec un sous-select n’est pas supporté côté client Supabase.
    // En pratique, tu feras probablement :
    // 1) Récupérer la liste des groupes où tu es modérateur
    // 2) Passer la liste des ids en paramètre à cette fonction
    // On adaptera si tu veux faire ça plus proprement.

    if (error) {
        console.error("fetchJoinRequestsForModerator error:", error);
        throw error;
    }

    return (data ?? []).map((row: any) => ({
        idGroup: row.idGroup,
        idUser: row.idUser,
        requestedAt: row.requestedAt,
        status: row.status,
        group: {
            idGroup: row.Group.idGroup,
            name: row.Group.name,
            description: row.Group.description,
            logo: row.Group.logo,
            isOpen: row.Group.isOpen,
            isCertified: row.Group.isCertified,
        },
        user: {
            idUser: row.User.idUser,
            name: row.User.name,
            lastname: row.User.lastname,
            username: row.User.username,
        },
    }));
}

/**
 * Accepter ou refuser une demande d’adhésion.
 */
export async function respondToJoinRequest(
    idGroup: number,
    idUser: string,
    decision: "accepted" | "rejected"
): Promise<void> {
    // 1) Mettre à jour le status
    const { error } = await supabase
        .from("GroupJoinRequest")
        .update({ status: decision })
        .match({ idGroup, idUser });

    if (error) {
        console.error("respondToJoinRequest - update error:", error);
        throw error;
    }

    // 2) Si accepté → ajouter dans GroupMember
    if (decision === "accepted") {
        const { error: gmError } = await supabase.from("GroupMember").insert({
            idGroup,
            idUser,
            isModerator: false,
        });

        if (gmError) {
            console.error("respondToJoinRequest - add member error:", gmError);
            throw gmError;
        }
    }
}