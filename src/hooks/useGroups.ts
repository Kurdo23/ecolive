import {useCallback, useEffect, useState} from "react";
import {createGroup as apiCreateGroup, fetchGroupById, fetchGroups, joinGroup as apiJoinGroup, leaveGroup as apiLeaveGroup} from "@/api/groups";
import type {Group} from "@/domain/interfaces/Group.ts";
import type {GroupWithRelations} from "@/domain/interfaces/GroupWithRelations.ts";
import type {CreateGroupPayload} from "@/domain/types/CreateGroupPayload.ts";
import type {JoinStatus} from "@/domain/types/JoinStatus.ts";

type AsyncError = Error | null;

/**
 * Liste des communautés (page /groups)
 */
export function useGroupsList() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<AsyncError>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await fetchGroups();
            setGroups(data);
        } catch (err: unknown) {
            console.error(err);
            const typedError =
                err instanceof Error
                    ? err
                    : new Error("Erreur inconnue lors du chargement des communautés");
            setError(typedError);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    return {
        groups,
        loading,
        error,
        reload: load,
    };
}

/**
 * Détails d'une communauté (page /groups/:id)
 */
export function useGroupDetails(idGroup?: number) {
    const [group, setGroup] = useState<GroupWithRelations | null>(null);
    const [loading, setLoading] = useState<boolean>(Boolean(idGroup));
    const [error, setError] = useState<AsyncError>(null);

    const load = useCallback(async () => {
        if (!idGroup) return;

        setLoading(true);
        setError(null);

        try {
            const data = await fetchGroupById(idGroup);
            setGroup(data);
        } catch (err: unknown) {
            console.error(err);
            const typedError =
                err instanceof Error
                    ? err
                    : new Error("Erreur inconnue lors du chargement de la communauté");
            setError(typedError);
        } finally {
            setLoading(false);
        }
    }, [idGroup]);

    useEffect(() => {
        void load();
    }, [load]);

    return {
        group,
        loading,
        error,
        reload: load,
    };
}

/**
 * Création d'une communauté (page /groups/create)
 */
export function useCreateGroup() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<AsyncError>(null);

    const createGroup = useCallback(
        async (payload: CreateGroupPayload) => {
            setLoading(true);
            setError(null);

            try {
                return await apiCreateGroup(payload);
            } catch (err: unknown) {
                console.error(err);
                const typedError =
                    err instanceof Error
                        ? err
                        : new Error("Erreur inconnue lors de la création de la communauté");
                setError(typedError);
                throw typedError;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    return {
        createGroup,
        loading,
        error,
    };
}

/**
 * Rejoindre / demander à rejoindre une communauté
 * (bouton "Rejoindre" dans les détails par exemple)
 */
export function useJoinGroupActions() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<AsyncError>(null);

    const join = useCallback(
        async (idGroup: number): Promise<JoinStatus> => {
            setLoading(true);
            setError(null);

            try {
                return await apiJoinGroup(idGroup);
            } catch (err: unknown) {
                console.error(err);
                const typedError =
                    err instanceof Error
                        ? err
                        : new Error("Erreur inconnue lors de la demande d’adhésion");
                setError(typedError);
                throw typedError;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    return {
        join,
        loading,
        error,
    };
}

export function useLeaveGroupActions() {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const leave = useCallback(async (idGroup: number, newModeratorId?: string) => {
        setLoading(true);
        setError(null);

        try {
            await apiLeaveGroup(idGroup, newModeratorId);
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

    return { leave, loading, error };
}
