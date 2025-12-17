import React, {useEffect, useState, useRef, useCallback} from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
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
    Calendar,
    Settings,
    CheckCircle2,
    UserPlus,
    Activity,
    Loader2
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

import {useGroupManaStore} from "@/store/useGroupManaStore.ts";
import type {GroupProfile} from "@/domain/interfaces/GroupAdminInterface.ts";
interface GroupDetailedProfile extends GroupProfile {
    memberCount: number;
    adminUsers: {
        idUser: string;
        username: string | null;
        email: string;
        avatar?: string;
    }[];
    lastActivity: string | null;
}

const AdminGroupManagement: React.FC = () => {
    const {groupProfiles, stats, pagination, isLoading, error, fetchGroupSummary, fetchGroupDetail,
        softDeleteGroup,
        deleteGroup} = useGroupManaStore();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGroup, setSelectedGroup] = useState<GroupDetailedProfile | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isManageDialogOpen, setIsManageDialogOpen] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState<GroupProfile | null>(null);
    const [successMessage, setSuccessMessage] = useState<string>('');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoadingDetails, setIsLoadingDetails] = useState(false);

    // Refs pour le scroll infini
    const observerTarget = useRef<HTMLDivElement>(null);
    const [isLoadingMore, setIsLoadingMore] = useState(false);

    // Charger la première page
    useEffect(() => {
        fetchGroupSummary(1, searchTerm);
        setCurrentPage(1);
    }, [searchTerm]);

    // Fonction pour charger plus de groupes depuis la BD
    const loadMoreGroups = useCallback(async () => {
        if (isLoadingMore || !pagination?.hasMore) return;

        setIsLoadingMore(true);
        const nextPage = currentPage + 1;

        try {
            await fetchGroupSummary(nextPage, searchTerm);
            setCurrentPage(nextPage);
        } catch (error) {
            console.error('Erreur lors du chargement des groupes:', error);
        } finally {
            setIsLoadingMore(false);
        }
    }, [currentPage, searchTerm, pagination?.hasMore, isLoadingMore, fetchGroupSummary]);

    // Intersection Observer pour détecter quand l'utilisateur atteint le bas
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && !isLoadingMore && pagination?.hasMore) {
                    loadMoreGroups();
                }
            },
            { threshold: 0.1, rootMargin: '100px' }
        );

        const currentTarget = observerTarget.current;
        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [loadMoreGroups, isLoadingMore, pagination?.hasMore]);

    const handleGroupClick = async (group: number) => {

        setIsLoadingDetails(true);
        setIsDetailsDialogOpen(true);
        setSelectedGroup(null);



        try {
            const detailedGroup = await fetchGroupDetail(group);
            setSelectedGroup(detailedGroup);
            console.log('Réponse complète:', detailedGroup);

        } catch (error) {
            console.error('Erreur lors du chargement des détails:', error);
            showSuccessMessage('Erreur lors du chargement des détails du groupe');
            setIsDetailsDialogOpen(false);
        } finally {
            setIsLoadingDetails(false);
        }
    };

    const handleDeleteGroup = (group: GroupProfile) => {
        setGroupToDelete(group);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (groupToDelete) {
            setIsDeleteDialogOpen(false);
            setGroupToDelete(null);
            showSuccessMessage(`Le groupe "${groupToDelete.name}" a été supprimé.`);
        }
    };

    const handleManageGroup = async(groupId: number) => {
        setIsLoadingDetails(true);
        setIsManageDialogOpen(true);
        setSelectedGroup(null);


        try {
            const detailedGroup = await fetchGroupDetail(groupId);
            setSelectedGroup(detailedGroup);
        } catch (error) {
            console.error('Erreur lors du chargement des détails:', error);
            showSuccessMessage('Erreur lors du chargement des détails du groupe');
            setIsManageDialogOpen(false);
        } finally {
            setIsLoadingDetails(false);
        }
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
                <Badge className={styles["inactive"]}>
                    {labels['inactive']}
                </Badge>
            );
        }
        return (
            <Badge className={styles["active"]}>
                {labels["active"]}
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

    const getCertification = (certified: boolean) => {
        if(certified){
            return (
                <Badge>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-shield-check-icon lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
                    <span>certifié</span>
                </Badge>
            )
        }
    }



    const getInitials = (name: string) => {
        return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
    };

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

                {/* Erreur */}
                {error && (
                    <Alert className="bg-red-50 border-red-200">
                        <AlertDescription className="text-red-800">{error}</AlertDescription>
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
                            <div className="text-2xl font-bold">{stats?.totalGroups || 0}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Groupes actifs</CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats?.activeGroups || 0}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Groupes inactifs</CardTitle>
                            <UserPlus className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats?.inactiveGroups || 0}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recherche */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Rechercher par nom de groupe"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Liste des groupes avec scroll infini */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Groupes ({pagination?.totalCount || 0})
                        </CardTitle>
                        <CardDescription>
                            Affichage de {groupProfiles.length} sur {pagination?.totalCount || 0} groupes
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Chargement initial */}
                        {isLoading && groupProfiles.length === 0 ? (
                            <div className="flex justify-center items-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                <span className="ml-3 text-slate-600">Chargement des groupes...</span>
                            </div>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    {groupProfiles.map(group => (
                                        <div
                                            key={group.idGroup}
                                            className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                                            onClick={() => handleGroupClick(group.idGroup)}
                                        >
                                            <div className="flex items-center gap-4 flex-1">
                                                <Avatar className="h-12 w-12">
                                                    <AvatarImage src={group.logo} alt={group.name} />
                                                    <AvatarFallback className="bg-purple-100 text-purple-600">
                                                        {group.logo || getInitials(group.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                        <h3 className="font-semibold text-slate-900">{group.name}</h3>
                                                        {getStatusBadge(group.isSoftDelete)}
                                                        {getCategoryBadge(group.isPublic)}
                                                        {getCertification(group.isCertified)}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleManageGroup(group.idGroup)}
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

                                {/* Indicateur de chargement pour le scroll infini */}
                                {pagination?.hasMore && (
                                    <div
                                        ref={observerTarget}
                                        className="flex justify-center items-center py-8"
                                    >
                                        {isLoadingMore && (
                                            <>
                                                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                                                <span className="ml-2 text-slate-600">Chargement de plus de groupes...</span>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Message de fin */}
                                {!pagination?.hasMore && groupProfiles.length > 0 && (
                                    <div className="text-center py-6 text-slate-500 text-sm">
                                        Tous les groupes ont été chargés ({pagination?.totalCount} au total)
                                    </div>
                                )}

                                {/* Message si aucun résultat */}
                                {groupProfiles.length === 0 && !isLoading && (
                                    <div className="text-center py-12 text-slate-500">
                                        <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                        <p>Aucun groupe trouvé</p>
                                        {searchTerm && (
                                            <p className="text-sm mt-2">Essayez de modifier votre recherche</p>
                                        )}
                                    </div>
                                )}
                            </>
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
                            <div className="bg-gray-100 p-4 rounded text-xs">
                                <p>Debug - Nom: {selectedGroup.name}</p>
                                <p>Debug - Admins: {JSON.stringify(selectedGroup.adminUsers)}</p>
                                <p>Debug - created_at: {selectedGroup.created_at}</p>
                                <p>Debug - lastActivity: {selectedGroup.lastActivity}</p>
                            </div>
                        )}
                        {isLoadingDetails ? (
                            <div className="flex justify-center items-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                                <span className="ml-3 text-slate-600">Chargement des détails...</span>
                            </div>
                        ) : selectedGroup && (
                            <div className="space-y-6">
                                {/* En-tête groupe */}
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={selectedGroup.logo} alt={selectedGroup.name} />
                                        <AvatarFallback className="bg-purple-100 text-purple-600 text-2xl">
                                            {selectedGroup.logo}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                                            {selectedGroup.name}
                                        </h3>
                                        <p className="text-slate-600 mb-3">{selectedGroup.description}</p>
                                        <div className="flex gap-2 flex-wrap">
                                            {getStatusBadge(selectedGroup.isSoftDelete)}
                                            {getCategoryBadge(selectedGroup.isPublic)}
                                            {getCertification(selectedGroup.isCertified)}
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <h4 className="font-semibold text-slate-900">Informations générales</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="flex items-center gap-3">
                                                <Users className="h-5 w-5 text-slate-400" />
                                                <div>
                                                    <p className="text-xs text-slate-500">Membres</p>
                                                    <p className="text-sm font-medium">{selectedGroup.memberCount}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <UserPlus className="h-5 w-5 text-slate-400" />
                                                <div>
                                                    <p className="text-xs text-slate-500">Modérateur(s)</p>
                                                    {
                                                        selectedGroup.adminUsers?.map((admin, index) => (
                                                            <div key={admin.idUser || index}>
                                                                <p className="text-sm font-medium">{admin.username}</p>
                                                            </div>
                                                        ))}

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
                                                        {new Date().toLocaleDateString('fr-FR')}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                            </DialogContent>
                            </Dialog>


                                {/*

                                {selectedGroup && (
                            <div className="space-y-6">
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={selectedGroup.logo} alt={selectedGroup.name} />
                                        <AvatarFallback className="bg-purple-100 text-purple-600 text-2xl">
                                            {selectedGroup.logo}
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




/*
}
                {
                /* Dialog gestion groupe */
                                }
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
                                                    showSuccessMessage('Groupe activé avec succès');
                                                    setIsManageDialogOpen(false);
                                                }}
                                            >
                                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                                Actif
                                            </Button>
                                            <Button
                                                variant={selectedGroup.isSoftDelete ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => {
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

export default AdminGroupManagement;