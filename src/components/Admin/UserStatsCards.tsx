import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Ban } from 'lucide-react';

interface UserStatsCardsProps {
    totalUsers: number;
    deletedUsers?: number;
}

export const UserStatsCards: React.FC<UserStatsCardsProps> = ({
                                                                  totalUsers,
                                                                  deletedUsers = 0
                                                              }) => {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                        Total Utilisateurs
                    </CardTitle>
                    <Users className="h-5 w-5 text-slate-400" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-slate-900">{totalUsers}</div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-600">
                        Utilisateurs Désactivés
                    </CardTitle>
                    <Ban className="h-5 w-5 text-red-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-red-600">{deletedUsers}</div>
                </CardContent>
            </Card>
        </div>
    );
};