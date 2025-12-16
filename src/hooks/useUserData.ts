import { useState, useEffect } from 'react';
import { useUserStore } from '@/store/useUserRepoStore';
import type { UserProfil } from '@/domain/interfaces/UserProfil';
import type { User } from '@/domain/interfaces/User.ts';

export const useUserData = () => {
    const { users: storeUsers, fetchAll } = useUserStore();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string>('');

    const convertDBUserToUser = (dbUser: UserProfil): User => {
        const toISOString = (date: string | Date | null | undefined): string => {
            if (!date) return new Date().toISOString();
            if (typeof date === 'string') return date;
            return date.toISOString();
        };

        const lastLoginDate = dbUser.last_sign_in_at ? new Date(dbUser.last_sign_in_at) : null;
        const now = new Date();
        const daysSinceLogin = lastLoginDate
            ? Math.floor((now.getTime() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24))
            : 999;

        const status: 'active' | 'inactive' = daysSinceLogin <= 30 ? 'active' : 'inactive';

        return {
            id: dbUser.idUser,
            username: dbUser.username || `${dbUser.name || 'user'}.${dbUser.lastname || 'unknown'}`.toLowerCase(),
            email: dbUser.email || 'email@non-renseigné.com',
            firstName: dbUser.name || 'Prénom',
            lastName: dbUser.lastname || 'Nom',
            avatar: dbUser.avatar,
            joinDate: toISOString(dbUser.dateinscription),
            status,
            points: dbUser.xp || 0,
            lastLogin: toISOString(dbUser.last_sign_in_at || dbUser.dateinscription),
            isAdmin: dbUser.isadmin || false,
            firstLogin: dbUser.first_login ?? true,
            isSoftDeleted: dbUser.isSoftDelete || false,
        };
    };

    useEffect(() => {
        const loadUsers = async () => {
            setLoading(true);
            try {
                await fetchAll();
            } catch (error) {
                console.error('Erreur lors du chargement des utilisateurs:', error);
                setErrorMessage('Erreur lors du chargement des utilisateurs');
            } finally {
                setLoading(false);
            }
        };

        loadUsers();
    }, [fetchAll]);

    useEffect(() => {
        if (storeUsers && Array.isArray(storeUsers)) {
            const convertedUsers = storeUsers.map(convertDBUserToUser);
            setUsers(convertedUsers);
        }
    }, [storeUsers]);

    return {
        users,
        setUsers,
        loading,
        errorMessage,
        setErrorMessage
    };
};