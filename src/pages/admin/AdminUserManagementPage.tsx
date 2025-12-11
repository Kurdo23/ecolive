import React, { useState } from 'react';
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
    Mail,
    Trash2,
    ChevronLeft,
    ChevronRight,
    User,
    Calendar,
    Trophy,
    TrendingDown,
    MapPin,
    Phone,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface User {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    avatar?: string;
    phone?: string;
    address?: string;
    city?: string;
    joinDate: string;
    status: 'active' | 'inactive' | 'suspended';
    carbonFootprint: number;
    completedChallenges: number;
    points: number;
    lastLogin: string;
}

// Génération de données mock
const generateMockUsers = (): User[] => {
    const firstNames = ['Marie', 'Jean', 'Sophie', 'Pierre', 'Claire', 'Lucas', 'Emma', 'Thomas', 'Julie', 'Antoine'];
    const lastNames = ['Dupont', 'Martin', 'Bernard', 'Dubois', 'Laurent', 'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Moreau'];
    const cities = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille', 'Nantes', 'Strasbourg'];

    const users: User[] = [];
    for (let i = 1; i <= 87; i++) {
        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
        users.push({
            id: `user-${i}`,
            username: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}`,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
            firstName,
            lastName,
            avatar: Math.random() > 0.5 ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}` : undefined,
            phone: `+33 6 ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 90 + 10)}`,
            address: `${Math.floor(Math.random() * 200 + 1)} rue de la ${['République', 'Liberté', 'Paix', 'Victoire'][Math.floor(Math.random() * 4)]}`,
            city: cities[Math.floor(Math.random() * cities.length)],
            joinDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28 + 1)).toISOString().split('T')[0],
            status: ['active', 'active', 'active', 'inactive', 'suspended'][Math.floor(Math.random() * 5)] as 'active' | 'inactive' | 'suspended',
            carbonFootprint: Math.random() * 5 + 4,
            completedChallenges: Math.floor(Math.random() * 15),
            points: Math.floor(Math.random() * 1000),
            lastLogin: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
    }
    return users;
};

const AdminUserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>(generateMockUsers());
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [successMessage, setSuccessMessage] = useState<string>('');

    const ITEMS_PER_PAGE = 20;

    // Filtrage des utilisateurs
    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination
    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentUsers = filteredUsers.slice(startIndex, endIndex);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleUserClick = (user: User) => {
        setSelectedUser(user);
        setIsDetailsDialogOpen(true);
    };

    const handleDeleteUser = (user: User) => {
        setUserToDelete(user);
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (userToDelete) {
            setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
            setIsDeleteDialogOpen(false);
            setUserToDelete(null);
            showSuccessMessage(`L'utilisateur ${userToDelete.username} a été supprimé.`);

            // Ajuster la page si nécessaire
            const newTotalPages = Math.ceil((filteredUsers.length - 1) / ITEMS_PER_PAGE);
            if (currentPage > newTotalPages && newTotalPages > 0) {
                setCurrentPage(newTotalPages);
            }
        }
    };

    const handleContactUser = (user: User) => {
        setSelectedUser(user);
        setIsContactDialogOpen(true);
    };

    const showSuccessMessage = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 5000);
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
            suspended: 'bg-red-100 text-red-800',
        };
        const labels = {
            active: 'Actif',
            inactive: 'Inactif',
            suspended: 'Suspendu',
        };
        return (
            <Badge className={styles[status as keyof typeof styles]}>
                {labels[status as keyof typeof labels]}
            </Badge>
        );
    };

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* En-tête */}
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900">Gestion des utilisateurs</h1>
                    <p className="text-slate-600">
                        Gérez les utilisateurs de la plateforme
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
                            <CardTitle className="text-sm font-medium">Total utilisateurs</CardTitle>
                            <User className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Actifs</CardTitle>
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.filter(u => u.status === 'active').length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Inactifs</CardTitle>
                            <AlertCircle className="h-4 w-4 text-gray-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.filter(u => u.status === 'inactive').length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Suspendus</CardTitle>
                            <AlertCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.filter(u => u.status === 'suspended').length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recherche */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Rechercher par pseudo, email ou nom..."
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

                {/* Liste des utilisateurs */}
                <Card>
                    <CardHeader>
                        <CardTitle>
                            Utilisateurs ({filteredUsers.length})
                        </CardTitle>
                        <CardDescription>
                            Page {currentPage} sur {totalPages} • Affichage de {startIndex + 1}-{Math.min(endIndex, filteredUsers.length)} sur {filteredUsers.length}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {currentUsers.map(user => (
                                <div
                                    key={user.id}
                                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                                    onClick={() => handleUserClick(user)}
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <Avatar className="h-12 w-12">
                                            <AvatarImage src={user.avatar} alt={user.username} />
                                            <AvatarFallback className="bg-blue-100 text-blue-600">
                                                {getInitials(user.firstName, user.lastName)}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-semibold text-slate-900">{user.username}</h3>
                                                {getStatusBadge(user.status)}
                                            </div>
                                            <p className="text-sm text-slate-600">{user.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleContactUser(user)}
                                            className="hover:bg-blue-50 hover:text-blue-600"
                                        >
                                            <Mail className="h-4 w-4 mr-2" />
                                            Contacter
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDeleteUser(user)}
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

                {/* Dialog détails utilisateur */}
                <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>Détails de l'utilisateur</DialogTitle>
                            <DialogDescription>
                                Informations complètes du profil
                            </DialogDescription>
                        </DialogHeader>
                        {selectedUser && (
                            <div className="space-y-6">
                                {/* En-tête profil */}
                                <div className="flex items-start gap-4 pb-4 border-b">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={selectedUser.avatar} alt={selectedUser.username} />
                                        <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">
                                            {getInitials(selectedUser.firstName, selectedUser.lastName)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-slate-900 mb-1">
                                            {selectedUser.firstName} {selectedUser.lastName}
                                        </h3>
                                        <p className="text-slate-600 mb-2">@{selectedUser.username}</p>
                                        {getStatusBadge(selectedUser.status)}
                                    </div>
                                </div>

                                {/* Informations de contact */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-900">Informations de contact</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center gap-3">
                                            <Mail className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Email</p>
                                                <p className="text-sm font-medium">{selectedUser.email}</p>
                                            </div>
                                        </div>
                                        {selectedUser.phone && (
                                            <div className="flex items-center gap-3">
                                                <Phone className="h-5 w-5 text-slate-400" />
                                                <div>
                                                    <p className="text-xs text-slate-500">Téléphone</p>
                                                    <p className="text-sm font-medium">{selectedUser.phone}</p>
                                                </div>
                                            </div>
                                        )}
                                        {selectedUser.address && (
                                            <div className="flex items-center gap-3">
                                                <MapPin className="h-5 w-5 text-slate-400" />
                                                <div>
                                                    <p className="text-xs text-slate-500">Adresse</p>
                                                    <p className="text-sm font-medium">{selectedUser.address}</p>
                                                    <p className="text-sm text-slate-600">{selectedUser.city}</p>
                                                </div>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-5 w-5 text-slate-400" />
                                            <div>
                                                <p className="text-xs text-slate-500">Membre depuis</p>
                                                <p className="text-sm font-medium">{new Date(selectedUser.joinDate).toLocaleDateString('fr-FR')}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Statistiques */}
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-slate-900">Statistiques</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-blue-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <Trophy className="h-4 w-4 text-blue-600" />
                                                <p className="text-xs text-blue-600 font-medium">Points</p>
                                            </div>
                                            <p className="text-2xl font-bold text-blue-900">{selectedUser.points}</p>
                                        </div>
                                        <div className="bg-green-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                                                <p className="text-xs text-green-600 font-medium">Défis complétés</p>
                                            </div>
                                            <p className="text-2xl font-bold text-green-900">{selectedUser.completedChallenges}</p>
                                        </div>
                                        <div className="bg-purple-50 p-4 rounded-lg">
                                            <div className="flex items-center gap-2 mb-1">
                                                <TrendingDown className="h-4 w-4 text-purple-600" />
                                                <p className="text-xs text-purple-600 font-medium">Empreinte carbone</p>
                                            </div>
                                            <p className="text-2xl font-bold text-purple-900">{selectedUser.carbonFootprint.toFixed(1)} t</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Dernière connexion */}
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-sm text-slate-600">
                                        Dernière connexion : <span className="font-medium">{new Date(selectedUser.lastLogin).toLocaleDateString('fr-FR')}</span>
                                    </p>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>

                {/* Dialog contact */}
                <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Contacter l'utilisateur</DialogTitle>
                            <DialogDescription>
                                Envoyer un message à {selectedUser?.username}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Objet</label>
                                <Input placeholder="Objet du message" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Message</label>
                                <textarea
                                    className="w-full min-h-[120px] px-3 py-2 text-sm border rounded-md"
                                    placeholder="Votre message..."
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsContactDialogOpen(false)}>
                                    Annuler
                                </Button>
                                <Button
                                    className="bg-blue-600 hover:bg-blue-700"
                                    onClick={() => {
                                        setIsContactDialogOpen(false);
                                        showSuccessMessage(`Message envoyé à ${selectedUser?.username}`);
                                    }}
                                >
                                    <Mail className="h-4 w-4 mr-2" />
                                    Envoyer
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>

                {/* Dialog suppression */}
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer cet utilisateur ?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Cette action est irréversible. L'utilisateur "{userToDelete?.username}" et toutes ses données
                                seront définitivement supprimés de la plateforme.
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

export default AdminUserManagementPage;