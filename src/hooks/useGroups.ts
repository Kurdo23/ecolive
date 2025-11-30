// src/hooks/useGroups.ts
import { useCallback, useEffect, useState } from "react";
import {
    fetchGroups,
    fetchGroupById,
    createGroup as apiCreateGroup,
    joinGroup,
} from "@/api/groups";
import type {Group} from "@/domain/groups/Group";
import type {GroupWithRelations} from "@/domain/groups/GroupWithRelations";
import type {CreateGroupPayload} from "@/domain/groups/CreateGroupPayload";

// 1) Liste des groupes (GroupsListPage)
export function useGroupsList() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchGroups();
            setGroups(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err : new Error("Erreur inconnue"));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    return { groups, loading, error, reload: load };
}

// 2) Détail d’un groupe (GroupDetailPage)
export function useGroupDetails(idGroup?: number) {
    const [group, setGroup] = useState<GroupWithRelations | null>(null);
    const [loading, setLoading] = useState<boolean>(!!idGroup);
    const [error, setError] = useState<Error | null>(null);

    const load = useCallback(async () => {
        if (!idGroup) return;
        setLoading(true);
        setError(null);

        try {
            const data = await fetchGroupById(idGroup);
            setGroup(data);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err : new Error("Erreur inconnue"));
        } finally {
            setLoading(false);
        }
    }, [idGroup]);

    useEffect(() => {
        void load();
    }, [load]);

    return { group, loading, error, reload: load };
}

// 3) Création d’un groupe (CreateGroupPage)
export function useCreateGroup() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const createGroup = useCallback(
        async (payload: CreateGroupPayload) => {
            setLoading(true);
            setError(null);

            try {
                const group = await apiCreateGroup(payload);
                return group;
            } catch (err) {
                console.error(err);
                const typed =
                    err instanceof Error ? err : new Error("Erreur inconnue");
                setError(typed);
                throw typed;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    return { createGroup, loading, error };
}

// 4) Rejoindre / demander à rejoindre (JoinButton)
export function useJoinGroupActions() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const join = useCallback(async (idGroup: number) => {
        setLoading(true);
        setError(null);

        try {
            const status = await joinGroup(idGroup); // ← appelle ton api/groups.ts
            return status; // "member" | "pending"
        } catch (err) {
            console.error(err);
            const typed =
                err instanceof Error ? err : new Error("Erreur inconnue");
            setError(typed);
            throw typed;
        } finally {
            setLoading(false);
        }
    }, []);

    return { join, loading, error };
}
