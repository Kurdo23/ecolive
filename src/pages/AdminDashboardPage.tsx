import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingDown, Trophy, Activity, AlertCircle } from 'lucide-react';
import AdminStatCard from "@/components/Admin/AdminStatCard.tsx";
import AdminChartCard from "@/components/Admin/AdminChartCard.tsx";

// Simule un store Zustand pour l'authentification
/*interface AuthStore {
    user: {
        id: string;
        name: string;
        role: 'admin' | 'user';
    } | null;
    isAdmin: () => boolean;
}*/

// Simulation de données
const mockUserGrowthData = [
    { mois: 'Jan', utilisateurs: 45 },
    { mois: 'Fév', utilisateurs: 78 },
    { mois: 'Mar', utilisateurs: 123 },
    { mois: 'Avr', utilisateurs: 189 },
    { mois: 'Mai', utilisateurs: 267 },
    { mois: 'Jun', utilisateurs: 342 },
];

const mockCarbonEvolutionData = [
    { mois: 'Jan', moyenne: 8.5 },
    { mois: 'Fév', moyenne: 8.1 },
    { mois: 'Mar', moyenne: 7.8 },
    { mois: 'Avr', moyenne: 7.3 },
    { mois: 'Mai', moyenne: 6.9 },
    { mois: 'Jun', moyenne: 6.4 },
];

const mockChallengeParticipationData = [
    { défi: 'Transport vert', participants: 156 },
    { défi: 'Alimentation locale', participants: 134 },
    { défi: 'Zéro déchet', participants: 198 },
    { défi: 'Énergie propre', participants: 89 },
    { défi: 'Consommation responsable', participants: 167 },
];

const mockUserCategoryData = [
    { name: 'Actifs', value: 245, color: '#10b981' },
    { name: 'Occasionnels', value: 67, color: '#f59e0b' },
    { name: 'Nouveaux', value: 30, color: '#3b82f6' },
];


const AdminStatsDashboard: React.FC = () => {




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

    const totalUsers = 342;
    const totalChallenges = mockChallengeParticipationData.reduce((sum, c) => sum + c.participants, 0);
    const avgCarbonReduction = 24.7;
    const activeToday = 127;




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
                        value={`${totalUsers}`}
                        icon={Users}
                        iconColor={"text-blue-600"}
                        valueClassName={"text-2xl font-bold"}
                        descriptionClassName={"text-xs text-slate-600 mt-1"}
                        description={"76 ce mois-ci  "}></AdminStatCard>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Utilisateurs totaux</CardTitle>
                            <Users className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalUsers}</div>
                            <p className="text-xs text-slate-600 mt-1">+75 ce mois-ci</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Participations aux défis</CardTitle>
                            <Trophy className="h-4 w-4 text-amber-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{totalChallenges}</div>
                            <p className="text-xs text-slate-600 mt-1">Toutes catégories</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Réduction carbone moy.</CardTitle>
                            <TrendingDown className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{avgCarbonReduction}%</div>
                            <p className="text-xs text-slate-600 mt-1">Sur 6 mois</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Actifs aujourd'hui</CardTitle>
                            <Activity className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{activeToday}</div>
                            <p className="text-xs text-slate-600 mt-1">37% des utilisateurs</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Onglets de statistiques détaillées */}
                <Tabs defaultValue="users" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="users">Utilisateurs</TabsTrigger>
                        <TabsTrigger value="challenges">Défis</TabsTrigger>
                        <TabsTrigger value="carbon">Empreinte carbone</TabsTrigger>
                    </TabsList>

                    <TabsContent value="users" className="space-y-4">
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

                            <Card>
                                <CardHeader>
                                    <CardTitle>Croissance des utilisateurs</CardTitle>
                                    <CardDescription>Évolution du nombre d'utilisateurs sur 6 mois</CardDescription>
                                </CardHeader>
                                <CardContent>
                                </CardContent>
                            </Card>

                            <AdminChartCard title={"Répartition des utilisateurs"}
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

                            <Card>
                                <CardHeader>
                                    <CardTitle>Répartition des utilisateurs</CardTitle>
                                    <CardDescription>Par niveau d'activité</CardDescription>
                                </CardHeader>
                                <CardContent>

                                </CardContent>
                            </Card>
                        </div>

                        <Card>
                            <CardHeader>
                                <CardTitle>Tableau récapitulatif des utilisateurs</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 font-medium">Catégorie</th>
                                            <th className="text-left py-3 px-4 font-medium">Nombre</th>
                                            <th className="text-left py-3 px-4 font-medium">Pourcentage</th>
                                            <th className="text-left py-3 px-4 font-medium">Évolution</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        <tr className="border-b hover:bg-slate-50">
                                            <td className="py-3 px-4">Utilisateurs actifs</td>
                                            <td className="py-3 px-4">245</td>
                                            <td className="py-3 px-4">71.6%</td>
                                            <td className="py-3 px-4 text-green-600">+12%</td>
                                        </tr>
                                        <tr className="border-b hover:bg-slate-50">
                                            <td className="py-3 px-4">Utilisateurs occasionnels</td>
                                            <td className="py-3 px-4">67</td>
                                            <td className="py-3 px-4">19.6%</td>
                                            <td className="py-3 px-4 text-amber-600">-3%</td>
                                        </tr>
                                        <tr className="hover:bg-slate-50">
                                            <td className="py-3 px-4">Nouveaux utilisateurs</td>
                                            <td className="py-3 px-4">30</td>
                                            <td className="py-3 px-4">8.8%</td>
                                            <td className="py-3 px-4 text-green-600">+45%</td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="challenges" className="space-y-4">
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
                        </Card>
                    </TabsContent>

                    <TabsContent value="carbon" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Évolution de l'empreinte carbone moyenne</CardTitle>
                                <CardDescription>Tonnes de CO₂ par utilisateur sur 6 mois</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ResponsiveContainer width="100%" height={350}>
                                    <LineChart data={mockCarbonEvolutionData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="mois" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="moyenne" stroke="#10b981" strokeWidth={2} name="Empreinte carbone (t CO₂)" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Réduction totale</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-green-600">718 t</div>
                                    <p className="text-xs text-slate-600 mt-1">CO₂ économisé collectivement</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Meilleur progrès</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-blue-600">-42%</div>
                                    <p className="text-xs text-slate-600 mt-1">Utilisateur le plus performant</p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Objectif global</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-3xl font-bold text-purple-600">87%</div>
                                    <p className="text-xs text-slate-600 mt-1">De l'objectif -30% atteint</p>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default AdminStatsDashboard;