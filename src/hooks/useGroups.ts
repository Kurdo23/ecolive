// src/hooks/useGroups.ts
import { useEffect, useState, useCallback } from "react";
import {
    fetchGroups,
    fetchGroupById,
    createGroup,
    joinOpenGroup,
    requestJoinGroup,
    respondToJoinRequest,
    type Group,
    type GroupWithRelations,
    type CreateGroupPayload,
} from "@/api/groups";

export function useGroupsList() {
    const [groups, setGroups] = useState<Group[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        fetchGroups()
            .then((data) => {
                if (!cancelled) {
                    setGroups(data);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    return { groups, loading, error };
}

export function useGroupDetails(idGroup?: number) {
    const [group, setGroup] = useState<GroupWithRelations | null>(null);
    const [loading, setLoading] = useState(!!idGroup);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!idGroup) return;

        let cancelled = false;
        setLoading(true);

        fetchGroupById(idGroup)
            .then((data) => {
                if (!cancelled) {
                    setGroup(data);
                }
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [idGroup]);

    return { group, loading, error, setGroup };
}

export function useCreateGroup() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const handleCreateGroup = useCallback(
        async (payload: CreateGroupPayload) => {
            setLoading(true);
            setError(null);
            try {
                const group = await createGroup(payload);
                return group;
            } catch (err: any) {
                setError(err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return { createGroup: handleCreateGroup, loading, error };
}

export function useJoinGroupActions() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const joinOpen = useCallback(async (idGroup: number) => {
        setLoading(true);
        setError(null);
        try {
            await joinOpenGroup(idGroup);
        } catch (err: any) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const requestJoin = useCallback(async (idGroup: number) => {
        setLoading(true);
        setError(null);
        try {
            await requestJoinGroup(idGroup);
        } catch (err: any) {
            setError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const respond = useCallback(
        async (idGroup: number, idUser: string, decision: "accepted" | "rejected") => {
            setLoading(true);
            setError(null);
            try {
                await respondToJoinRequest(idGroup, idUser, decision);
            } catch (err: any) {
                setError(err);
                throw err;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return { joinOpen, requestJoin, respond, loading, error };
}
