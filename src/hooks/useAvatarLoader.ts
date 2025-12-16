import { useState, useEffect } from 'react';
import type { User } from '@/domain/interfaces/User.ts';

export const useAvatarLoader = (currentUsers: User[], currentPage: number, searchTerm: string) => {
    const [avatarUrls, setAvatarUrls] = useState<Record<string, string>>({});

    const fetchAvatarUrl = async (avatarPath: string): Promise<string | null> => {
        try {
            const { UserApi } = await import('@/api/userService');
            return await UserApi.getAvatarUrl(avatarPath);
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'avatar:', error);
            return null;
        }
    };

    useEffect(() => {
        const loadAvatars = async () => {
            const usersToLoad = currentUsers.filter(user => user.avatar && !avatarUrls[user.id]);

            if (usersToLoad.length === 0) return;

            const promises = usersToLoad.map(async (user) => {
                try {
                    const url = await fetchAvatarUrl(user.avatar!);
                    return url ? { id: user.id, url } : null;
                } catch (error) {
                    console.error(`Erreur chargement avatar pour ${user.id}:`, error);
                    return null;
                }
            });

            const results = await Promise.all(promises);
            const newUrls: Record<string, string> = {};

            results.forEach(result => {
                if (result) {
                    newUrls[result.id] = result.url;
                }
            });

            if (Object.keys(newUrls).length > 0) {
                setAvatarUrls(prev => ({ ...prev, ...newUrls }));
            }
        };

        loadAvatars();
    }, [currentPage, searchTerm]);

    return avatarUrls;
};