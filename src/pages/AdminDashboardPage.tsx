import React, {useEffect, useState} from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingDown, Trophy, Activity, AlertCircle } from 'lucide-react';
import AdminStatCard from "@/components/Admin/AdminStatCard.tsx";
import AdminChartCard from "@/components/Admin/AdminChartCard.tsx";
import {useStatAdminStore} from "@/store/useStatAdminStore.ts";


const AdminStatsDashboard: React.FC = () => {

    //const fetchDashboardSummary = useStatAdminStore((state) => state.fetchDashboardSummary  );
    const {dashboardStats, isLoading, error, fetchDashboardSummary} = useStatAdminStore();

    useEffect(() => {
        fetchDashboardSummary();
    }, [fetchDashboardSummary]);
    console.log(isLoading)
    console.log(error)
    const users = dashboardStats?.users;
    const challenges = dashboardStats?.challenges;
    const usersByMonth = dashboardStats?.usersByMonth;
    console.log(usersByMonth)
    const now = new Date();
    const currentMonth = now.getMonth();
    const mockUserGrowthData = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(currentMonth - i);
        const monthLabel = date.toLocaleString('fr-FR', { month: 'short' });
        const monthData = dashboardStats?.usersByMonth?.find(month => month.month.substring(0,3).toLowerCase() === monthLabel.replace('.', '').toLowerCase());

        mockUserGrowthData.push({
            mois: monthLabel,
            utilisateurs: monthData?.count || 0 // Fallback to 0 if not found
        });
    }


    const mockUserCategoryData = [
        { name: 'Active', value: dashboardStats?.users.active, color: '#10b981' },
        { name: 'Inactive', value: dashboardStats?.users.inactive, color: '#f59e0b' },
        { name: 'New', value: dashboardStats?.users.newUsers, color: '#3b82f6' },
    ];

    const mockChallengeParticipationData = dashboardStats?.challenges.map(chall => ({
        défi: chall.name,
        participants: chall.participantCount
    })) || [];

    // Simulation d'un utilisateur admin pour la démo
    const [userRole] = useState<'admin' | 'user' | null>('admin');

    // Vérification des droits d'accès
    if (userRole !== 'admin') {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Alert className="max-w-md" variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        Vous n'avez pas les droits nécessaires pour accéder à ces statistiques.
                        Seuls les administrateurs peuvent consulter cette page.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }


    return (

        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* En-tête */}
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900">Statistiques d'utilisation</h1>
                    <p className="text-slate-600">
                        Vue d'ensemble des performances et de l'impact de la plateforme
                    </p>
                </div>

                {/* Cartes de statistiques principales */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <AdminStatCard
                        title={"Utilisateurs totaux"}
                        value={`${users?.total}`}
                        icon={Users}
                        iconColor={"text-blue-600"}
                        valueClassName={"text-2xl font-bold"}
                        descriptionClassName={"text-xs text-slate-600 mt-1"}
                        description={"76 ce mois-ci  "}></AdminStatCard>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Utilisateurs actif ce mois-ci</CardTitle>
                            <Users className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users?.activeThisMonth}</div>
                            <p className="text-xs text-slate-600 mt-1">+75 ce mois-ci</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Nombre de défis</CardTitle>
                            <Trophy className="h-4 w-4 text-amber-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{challenges?.length}</div>
                            <p className="text-xs text-slate-600 mt-1">catégorie: global</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Utilisateurs connectés aujourd'hui</CardTitle>
                            <TrendingDown className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users?.activeToday}</div>

                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Nouveaux utilisateurs ce mois-ci</CardTitle>
                            <Activity className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users?.newThisMonth}</div>
                            <p className="text-xs text-slate-600 mt-1">37% des utilisateurs</p>
                        </CardContent>
                    </Card>
                </div>



                <div className="space-y-4">
                    {/* Section Utilisateurs */}
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold">Utilisateurs</h2>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <AdminChartCard
                                title={"Croissance des utilisateurs"}
                                description={"Evolution du nombre d'utilisateurs sur 6 mois"}>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={mockUserGrowthData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="mois" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="utilisateurs" stroke="#3b82f6" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </AdminChartCard>

                            <AdminChartCard
                                title={"Répartition des utilisateurs"}
                                description={"Par niveau d'activité"}>
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie
                                            data={mockUserCategoryData}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="value"
                                        >
                                            {mockUserCategoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </AdminChartCard>
                        </div>
                    </div>

                    {/* Section Défis */}
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold">Défis</h2>

                        <Card>
                            <CardHeader>
                                <CardTitle>Participation aux défis</CardTitle>
                                <CardDescription>Nombre de participants par type de défi</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={350}>
                                    <BarChart data={mockChallengeParticipationData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="défi" angle={-15} textAnchor="end" height={80} />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="participants" fill="#10b981" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                        {/*
                        <Card>
                            <CardHeader>
                                <CardTitle>Tableau des défis</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 font-medium">Défi</th>
                                            <th className="text-left py-3 px-4 font-medium">Participants</th>
                                            <th className="text-left py-3 px-4 font-medium">Taux de complétion</th>
                                            <th className="text-left py-3 px-4 font-medium">Impact moyen</th>
                                        </tr>
                                        </thead>

                                         <tbody>
                                        {mockChallengeParticipationData.map((challenge, idx) => (
                                            <tr key={idx} className="border-b hover:bg-slate-50">
                                                <td className="py-3 px-4">{challenge.défi}</td>
                                                <td className="py-3 px-4">{challenge.participants}</td>
                                                <td className="py-3 px-4">{Math.floor(Math.random() * 30 + 60)}%</td>
                                                <td className="py-3 px-4 text-green-600">-{(Math.random() * 2 + 0.5).toFixed(1)} t CO₂</td>
                                            </tr>
                                        ))}
                                        </tbody>

                                    </table>
                                </div>
                            </CardContent>
                        </Card> */
                        }
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminStatsDashboard;
