// src/hooks/useGroups.ts
import {useCallback, useEffect, useState} from "react";
import {createGroup, fetchGroupById, fetchGroups, joinOpenGroup, requestJoinGroup,} from "@/api/groups";
import {type Group} from "@/domain/groups/Group";
import {type GroupWithRelations} from "@/domain/groups/GroupWithRelations";
import {type CreateGroupPayload} from "@/domain/groups/CreateGroupPayload";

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
                return await createGroup(payload);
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

    return { joinOpen, requestJoin, loading, error };
}
