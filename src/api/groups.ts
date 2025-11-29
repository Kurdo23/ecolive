import { supabase } from "@/api/supabaseClient";
import type{ Group } from "@/domain/groups/Group";
import type{ GroupWithRelations } from "@/domain/groups/GroupWithRelations";
import type{ CreateGroupPayload } from "@/domain/groups/CreateGroupPayload";

async function getCurrentUserId(): Promise<string> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
        throw new Error("Utilisateur non authentifié");
    }
    return data.user.id;
}

/**
 * Liste des groupes.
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
            idGroup: data.idGroup,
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
export async function createGroup(
    payload: CreateGroupPayload
): Promise<Group> {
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
 * Rejoindre un groupe ouvert (insert direct dans GroupMember).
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
 * Demander à rejoindre un groupe privé (insert dans GroupJoinRequest).
 */
export async function requestJoinGroup(idGroup: number): Promise<void> {
    const userId = await getCurrentUserId();

    const { error } = await supabase.from("GroupJoinRequest").insert({
        idGroup,
        idUser: userId,
        status: "pending",
    });

    if (error) {
        console.error("requestJoinGroup error:", error);
        throw error;
    }
}