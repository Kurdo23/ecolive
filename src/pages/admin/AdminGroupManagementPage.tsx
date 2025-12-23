import React, {useEffect, useState} from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
    Search,
    Users,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Calendar,
    //Trophy,
    //TrendingDown,
    Settings,
    CheckCircle2,
    UserPlus,
    //Target,
    Activity
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

import {useGroupManaStore} from "@/store/useGroupManaStore.ts";
import type {GroupProfile} from "@/domain/interfaces/GroupAdminInterface.ts";

/*interface Group {
    id: string;
    name: string;
    description: string;
    avatar?: string;
    createdDate: string;
    memberCount: number;
    adminId: string;
    adminName: string;
    category: 'entreprise' | 'association' | 'ecole' | 'famille' | 'amis';
    status: 'active' | 'inactive';
    totalPoints: number;
    completedChallenges: number;
    avgCarbonFootprint: number;
    lastActivity: string;
}*/

// Génération de données mock
/*const generateMockGroups = (): Group[] => {
    const groupNames = [
        'Éco-Warriors Paris', 'Les Verts de Lyon', 'Green Team Marseille', 'Écologie Bordeaux',
        'Zéro Déchet Lille', 'Transition Toulouse', 'Nature Strasbourg', 'Planète Nantes',
        'Climat Action Nice', 'Bio Breizh', 'Éco-Citoyens Grenoble', 'Sustainable Montpellier',
        'Green Office Lyon', 'Écologie & Cie', 'Les Éco-Responsables', 'Défi Climat Paris',
        'Association Terre Vivante', 'Collectif Bas Carbone', 'Famille Zéro Déchet',
        'Groupe Transition Énergétique', 'Écolo Friends', 'Team Green France'
    ];

    const descriptions = [
        'Ensemble pour un avenir plus vert',
        'Réduisons notre empreinte carbone collectivement',
        'Agir localement pour un impact global',
        'Communauté engagée pour la planète',
        'Partage d\'astuces et défis écologiques'
    ];

    const categories: ('entreprise' | 'association' | 'ecole' | 'famille' | 'amis')[] =
        ['entreprise', 'association', 'ecole', 'famille', 'amis'];

    const groups: Group[] = [];
    for (let i = 1; i <= 47; i++) {
        groups.push({
            id: `group-${i}`,
            name: groupNames[Math.floor(Math.random() * groupNames.length)] + ` ${i}`,
            description: descriptions[Math.floor(Math.random() * descriptions.length)],
            avatar: Math.random() > 0.5 ? `https://api.dicebear.com/7.x/shapes/svg?seed=${i}` : undefined,
            createdDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28 + 1)).toISOString().split('T')[0],
            memberCount: Math.floor(Math.random() * 100) + 5,
            adminId: `user-${i}`,
            adminName: ['Marie Dupont', 'Jean Martin', 'Sophie Bernard', 'Pierre Dubois'][Math.floor(Math.random() * 4)],
            category: categories[Math.floor(Math.random() * categories.length)],
            status: Math.random() > 0.2 ? 'active' : 'inactive',
            totalPoints: Math.floor(Math.random() * 5000) + 500,
            completedChallenges: Math.floor(Math.random() * 20) + 5,
            avgCarbonFootprint: Math.random() * 3 + 5,
            lastActivity: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
    }
    return groups;
};
*/
const AdminGroupManagementPage: React.FC = () => {

    const {groupProfiles,stats, pagination, isLoading, error, fetchGroupSummary} = useGroupManaStore();

    useEffect(() => {
        fetchGroupSummary();
    }, [fetchGroupSummary]);

    console.log("Au niveau de la page voici les groupes: ", groupProfiles);
    console.log("Au niveau également de la page: ", stats);
    console.log(isLoading);
    console.log(error);

    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedGroup, setSelectedGroup] = useState<GroupProfile | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<GroupProfile | null>(null);
    const [successMessage, setSuccessMessage] = useState<string>('');

    const pagecourant = pagination?.currentPage;
    const pageSize= pagination?.pageSize;
    const totalCount = pagination?.totalCount;
    const pagetotales = pagination?.totalPages;
    const hasMore = pagination?.hasMore;
    console.log(`this page ${pagecourant} - size is ${pageSize} - totalcount is ${totalCount} - totalPages is ${pagetotales} - hasMore is ${hasMore}`);

    // Filtrage des groupes
    const filteredGroups = groupProfiles.filter(group =>
            group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            group.description.toLowerCase().includes(searchTerm.toLowerCase())
        //|| group.adminName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    const ITEMS_PER_PAGE = 20;
    // Pagination
    const totalPages = Math.ceil(filteredGroups.length / ITEMS_PER_PAGE);
    const startIndex = ((pagecourant || 1) - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentGroups = filteredGroups.slice(startIndex, endIndex);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleGroupClick = (group: GroupProfile) => {
        setSelectedGroup(group);
        setIsDetailsDialogOpen(true);
    };

    const handleDeleteGroup = (group: GroupProfile) => {
        setGroupToDelete(group);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (groupToDelete) {
            //  setGroups(prev => prev.filter(g => g.id !== groupToDelete.idGroup));
            setIsDeleteDialogOpen(false);
            setGroupToDelete(null);
            showSuccessMessage(`Le groupe "${groupToDelete.name}" a été supprimé.`);

            const newTotalPages = Math.ceil((filteredGroups.length - 1) / ITEMS_PER_PAGE);
            if (currentPage > newTotalPages && newTotalPages > 0) {
                setCurrentPage(newTotalPages);
            }
        }
    };

    const handleManageGroup = (group: GroupProfile) => {
        setSelectedGroup(group);
        setIsManageDialogOpen(true);
    };

    const showSuccessMessage = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 5000);
    };

    const getStatusBadge = (status: boolean) => {
        const styles = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
        };
        const labels = {
            active: 'Actif',
            inactive: 'Inactif',
        };
        if(status){
            return  (
                <Badge className={styles["active"]}>
                    {labels['active']}
                </Badge>
            );
        }
        return (
            <Badge className={styles["inactive"]}>
                {labels["inactive"]}
            </Badge>
        );
    };

    const getCategoryBadge = (category: boolean) => {
        const styles = {
            public: 'bg-blue-100 text-blue-800',
            private: 'bg-purple-100 text-purple-800',

        };
        const labels = {
            public: '🌍 public',
            privé: '🔒 privé',

        };

        if(category){
            return (
                <Badge className={styles["public"]}>
                    {labels["public"]}
                </Badge>
            );
        }
        return (
            <Badge className={styles["private"]}>
                {labels["privé"]}
            </Badge>
        );
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* En-tête skeleton */}
                    <div className="space-y-2">
                        <Skeleton className="h-9 w-64" />
                        <Skeleton className="h-5 w-96" />
                    </div>

                    {/* Statistiques skeleton */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {[...Array(2)].map((_, i) => (
                            <Card key={i}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-4 w-4 rounded" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-8 w-16" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Recherche skeleton */}
                    <Card>
                        <CardContent className="pt-6">
                            <Skeleton className="h-10 w-full" />
                        </CardContent>
                    </Card>

                    {/* Liste skeleton */}
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-32" />
                            <Skeleton className="h-4 w-64 mt-2" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {[...Array(5)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between p-4 border rounded-lg"
                                    >
                                        <div className="flex items-center gap-4 flex-1">
                                            <Skeleton className="h-12 w-12 rounded-full" />
                                            <div className="flex-1 space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <Skeleton className="h-5 w-48" />
                                                    <Skeleton className="h-5 w-16" />
                                                    <Skeleton className="h-5 w-20" />
                                                </div>
                                                <div className="flex gap-4">
                                                    <Skeleton className="h-4 w-24" />
                                                    <Skeleton className="h-4 w-32" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Skeleton className="h-9 w-24" />
                                            <Skeleton className="h-9 w-9" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* En-tête */}
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900">Gestion des groupes</h1>
                    <p className="text-slate-600">
                        Gérez les groupes et communautés de la plateforme
                    </p>
                </div>

                {/* Message de succès */}
                {successMessage && (
                    <Alert className="bg-green-50 border-green-200">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
                    </Alert>
                )}

                {/* Statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total groupes</CardTitle>
                            <Users className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.totalGroups}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Groupes actifs</CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.activeGroups}</div>
                        </CardContent>
                    </Card>
                    {
                        /*

                        <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total membres</CardTitle>
                            <UserPlus className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {groups.reduce((sum, g) => sum + g.memberCount, 0)}
                            </div>
                        </CardContent>
                    </Card>
                        <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Points totaux</CardTitle>
                            <Trophy className="h-4 w-4 text-amber-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {(groups.reduce((sum, g) => sum + g.totalPoints, 0) / 1000).toFixed(0)}k
                            </div>
                        </CardContent>
                    </Card>
                         */
                    }

                </div>

                {/* Recherche */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Rechercher par nom de groupe, description..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Liste des groupes */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Groupes ({filteredGroups.length})
                        </CardTitle>
                        <CardDescription>
                            Page {pagecourant} sur {pagetotales} • Affichage de {startIndex + 1}-{Math.min(endIndex, filteredGroups.length)} sur {filteredGroups.length}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {currentGroups.map(group => (
                                <div
                                    key={group.idGroup}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                                    onClick={() => handleGroupClick(group)}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src={group.logo} alt={group.name} />
                                            <AvatarFallback className="bg-purple-100 text-purple-600">
                                                {getInitials(group.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <h3 className="font-semibold text-slate-900">{group.name}</h3>
                                                {getStatusBadge(group.isSoftDelete)}
                                                {getCategoryBadge(group.isPublic)}
                                            </div>
                                            <div className="flex items-center gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                            {//{group.memberCount} membres
                                // TODO get total count
                            }

                        </span>
                                                <span>Admin: Nicolas {//{group.adminName} // TODO get admine name
                                                } </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleManageGroup(group)}
                                            className="hover:bg-blue-50 hover:text-blue-600"
                                        >
                                            <Settings className="h-4 w-4 mr-2" />
                                            Gérer
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDeleteGroup(group)}
                                            className="hover:bg-red-50 hover:text-red-600"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between mt-6 pt-4 border-t">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-2" />
                                    Précédent
                                </Button>

                                <div className="flex gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (currentPage <= 3) {
                                            pageNum = i + 1;
                                        } else if (currentPage >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = currentPage - 2 + i;
                                        }

                                        return (
                                            <Button
                                                key={pageNum}
                                                variant={currentPage === pageNum ? "default" : "outline"}
                                                size="sm"
                                                onClick={() => handlePageChange(pageNum)}
                                                className={currentPage === pageNum ? "bg-blue-600" : ""}
                                            >
                                                {pageNum}
                                            </Button>
                                        );
                                    })}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                >
                                    Suivant
                                    <ChevronRight className="h-4 w-4 ml-2" />
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Dialog détails groupe */}
                <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Détails du groupe</DialogTitle>
                            <DialogDescription>
                                Informations complètes du groupe
                            </DialogDescription>
                        </DialogHeader>
                        {selectedGroup && (
                            <div className="space-y-6">
                                {/* En-tête groupe */}
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={selectedGroup.logo} alt={selectedGroup.name} />
                                        <AvatarFallback className="bg-purple-100 text-purple-600 text-2xl">
                                            {getInitials(selectedGroup.name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                                            {selectedGroup.name}
                                        </h3>
                                        <p className="text-slate-600 mb-2">{selectedGroup.description}</p>
                                        <div className="flex gap-2 flex-wrap">
                                            {getStatusBadge(selectedGroup.isSoftDelete)}
                                            {getCategoryBadge(selectedGroup.isPublic)}
                                        </div>
                                    </div>
                                </div>

                                {/* Informations générales */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-900">Informations générales</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center gap-3">
                                            <Users className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Membres</p>
                                                <p className="text-sm font-medium">3 utilisateurs</p> {// TODO get all users count for selected group
                                            }
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <UserPlus className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Administrateur</p>
                                                <p className="text-sm font-medium">Nicolas</p>{// TODO get admin user for selected group
                                            }
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Date de création</p>
                                                <p className="text-sm font-medium">
                                                    {new Date(selectedGroup.created_at).toLocaleDateString('fr-FR')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Activity className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Dernière activité</p>
                                                <p className="text-sm font-medium">
                                                    {new Date().toLocaleDateString('fr-FR')} {/* TODO get the last activity */}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {
                                    /*

                                      <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-900">Statistiques du groupe</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-amber-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Trophy className="h-4 w-4 text-amber-600" />
                                                <p className="text-xs text-amber-600 font-medium">Points totaux</p>
                                            </div>
                                            <p className="text-2xl font-bold text-amber-900">{selectedGroup.totalPoints}</p>
                                        </div>
                                        <div className="bg-green-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Target className="h-4 w-4 text-green-600" />
                                                <p className="text-xs text-green-600 font-medium">Défis complétés</p>
                                            </div>
                                            <p className="text-2xl font-bold text-green-900">{selectedGroup.completedChallenges}</p>
                                        </div>
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <TrendingDown className="h-4 w-4 text-blue-600" />
                                                <p className="text-xs text-blue-600 font-medium">Empreinte carbone moy.</p>
                                            </div>
                                            <p className="text-2xl font-bold text-blue-900">{selectedGroup.avgCarbonFootprint.toFixed(1)} t</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-4 rounded-lg space-y-2">
                                    <h4 className="font-semibold text-slate-900 text-sm">Actions rapides</h4>
                                    <div className="flex gap-2">
                                        <Button variant="outline" size="sm" className="flex-1">
                                            <Users className="h-4 w-4 mr-2" />
                                            Voir les membres
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex-1">
                                            <Activity className="h-4 w-4 mr-2" />
                                            Voir l'activité
                                        </Button>
                                    </div>
                                </div>

                                     */
                                }
                                {/* Statistiques du groupe */}
                                {/* Actions rapides */}


                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Dialog gestion groupe */}
                <Dialog open={isManageDialogOpen} onOpenChange={setIsManageDialogOpen}>
                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle>Gérer le groupe</DialogTitle>
                            <DialogDescription>
                                Options de gestion pour "{selectedGroup?.name}"
                            </DialogDescription>
                        </DialogHeader>
                        {selectedGroup && (
                            <div className="space-y-4">
                                {/* Options de modification */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-900">Paramètres du groupe</h4>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Statut du groupe</label>
                                        <div className="flex gap-2">
                                            <Button
                                                variant={!selectedGroup.isSoftDelete ? 'default' : 'outline'}
                                                size="sm"
                                                className={!selectedGroup.isSoftDelete ? 'bg-green-600' : ''}
                                                onClick={() => {
                                                    /*   setGroups(prev => prev.map(g =>
                                                           g.idGroup === selectedGroup?.idGroup ? { ...g, status: 'active' } : g
                                                       ));*/
                                                    showSuccessMessage('Groupe activé avec succès');
                                                    setIsManageDialogOpen(false);
                                                }}
                                            >
                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                Actif
                                            </Button>
                                            <Button
                                                variant={!selectedGroup.isSoftDelete ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => {
                                                    /* setGroups(prev => prev.map(g =>
                                                         g.idGroup === selectedGroup?.idGroup ? { ...g, status: 'inactive' } : g
                                                     ));*/
                                                    showSuccessMessage('Groupe désactivé avec succès');
                                                    setIsManageDialogOpen(false);
                                                }}
                                            >
                                                Inactif
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Nom du groupe</label>
                                        <Input defaultValue={selectedGroup.name} />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Description</label>
                                        <textarea
                                            className="w-full min-h-[80px] px-3 py-2 text-sm border rounded-md"
                                            defaultValue={selectedGroup.description}
                                        />
                                    </div>
                                </div>

                                {/* Actions du groupe */}
                                <div className="space-y-3 pt-4 border-t">
                                    <h4 className="font-semibold text-slate-900">Actions</h4>
                                    <div className="space-y-2">
                                        <Button variant="outline" className="w-full justify-start">
                                            <Users className="h-4 w-4 mr-2" />
                                            Gérer les membres
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start">
                                            <UserPlus className="h-4 w-4 mr-2" />
                                            Changer l'administrateur
                                        </Button>
                                        <Button variant="outline" className="w-full justify-start">
                                            <Activity className="h-4 w-4 mr-2" />
                                            Voir les statistiques détaillées
                                        </Button>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-2 pt-4 border-t">
                                    <Button variant="outline" onClick={() => setIsManageDialogOpen(false)}>
                                        Annuler
                                    </Button>
                                    <Button
                                        className="bg-blue-600 hover:bg-blue-700"
                                        onClick={() => {
                                            setIsManageDialogOpen(false);
                                            showSuccessMessage('Modifications enregistrées avec succès');
                                        }}
                                    >
                                        Enregistrer
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Dialog suppression */}
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer ce groupe ?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Cette action est irréversible. Le groupe "{groupToDelete?.name}" et toutes ses données seront supprimés.
                                {// ({groupToDelete?.memberCount} membres, {groupToDelete?.totalPoints} points) seront définitivement supprimés.
                                }
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                                Supprimer
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
};

export default AdminGroupManagementPage;