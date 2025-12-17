import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useUserStore } from '@/store/useUserRepoStore';
import type { User } from '@/domain/interfaces/User.ts';
import {useUserData} from "@/hooks/useUserData.ts";
import {useAvatarLoader} from "@/hooks/useAvatarLoader.ts";
import {AlertMessages} from "@/components/Admin/AlertMessages.tsx";
import {UserStatsCards} from "@/components/Admin/UserStatsCards.tsx";
import {UserSearchBar} from "@/components/Admin/UserSearchBar.tsx";
import {UserListItem} from "@/components/Admin/UserListItem.tsx";
import {PaginationControls} from "@/components/Admin/PaginationControls.tsx";
import {UserDetailsDialog} from "@/components/Admin/UserDetailsDialog.tsx";
import {ContactUserDialog} from "@/components/Admin/ContactUserDialog.tsx";
import {DeleteUserDialog} from "@/components/Admin/DeleteUserDialog.tsx";
import {RestoreUserDialog} from "@/components/Admin/RestoreUserDialog.tsx";

const AdminUserManagement: React.FC = () => {
    const { deleteUser, restoreUser } = useUserStore();
    const { users, setUsers, loading, errorMessage, setErrorMessage } = useUserData();

    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
    const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);
    const [userToRestore, setUserToRestore] = useState<User | null>(null);
    const [deleteType, setDeleteType] = useState<'soft' | 'hard'>('soft');
    const [isDeleting, setIsDeleting] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string>('');

    const ITEMS_PER_PAGE = 20;

    const filteredUsers = users.filter(user =>
        (user.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const currentUsers = filteredUsers.slice(startIndex, endIndex);

    const avatarUrls = useAvatarLoader(currentUsers, currentPage, searchTerm);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleUserClick = (user: User) => {
        setSelectedUser(user);
        setIsDetailsDialogOpen(true);
    };

    const handleDeleteUser = (e: React.MouseEvent, user: User) => {
        e.stopPropagation();
        setUserToDelete(user);
        setDeleteType('soft');
        setIsDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (!userToDelete) return;

        setIsDeleting(true);
        setErrorMessage('');

        try {
            const success = await deleteUser(userToDelete.id, deleteType);

            if (success) {
                if (deleteType === 'soft') {
                    setUsers(prev => prev.map(u =>
                        u.id === userToDelete.id
                            ? { ...u, isDeleted: true, status: 'inactive' as const }
                            : u
                    ));
                } else {
                    setUsers(prev => prev.filter(u => u.id !== userToDelete.id));

                    const newTotalPages = Math.ceil((filteredUsers.length - 1) / ITEMS_PER_PAGE);
                    if (currentPage > newTotalPages && newTotalPages > 0) {
                        setCurrentPage(newTotalPages);
                    }
                }

                setIsDeleteDialogOpen(false);
                setUserToDelete(null);

                const message = deleteType === 'soft'
                    ? `L'utilisateur ${userToDelete.username} a été désactivé.`
                    : `L'utilisateur ${userToDelete.username} a été supprimé définitivement.`;

                showSuccessMessage(message);
            } else {
                setErrorMessage("Erreur lors de la suppression de l'utilisateur.");
            }
        } catch (error) {
            setErrorMessage("Erreur lors de la suppression de l'utilisateur: " + (error as Error).message);
        } finally {
            setIsDeleting(false);
        }
    };

    const handleContactUser = (e: React.MouseEvent, user: User) => {
        e.stopPropagation();
        setSelectedUser(user);
        setIsContactDialogOpen(true);
    };

    const handleSendMessage = (user: User) => {
        showSuccessMessage(`Message envoyé à ${user.username}`);
    };

    const handleRestoreUser = (e: React.MouseEvent, user: User) => {
        e.stopPropagation();
        setUserToRestore(user);
        setIsRestoreDialogOpen(true);
    };

    const confirmRestore = async () => {
        if (!userToRestore) return;

        setIsRestoring(true);
        setErrorMessage('');

        try {
            const success = await restoreUser(userToRestore.id);

            if (success) {
                setUsers(prev => prev.map(u =>
                    u.id === userToRestore.id
                        ? { ...u, isSoftDeleted: false, status: 'active' as const }
                        : u
                ));

                setIsRestoreDialogOpen(false);
                setUserToRestore(null);

                showSuccessMessage(`L'utilisateur ${userToRestore.username} a été restauré avec succès.`);
            } else {
                setErrorMessage("Erreur lors de la restauration de l'utilisateur.");
            }
        } catch (error) {
            setErrorMessage("Erreur lors de la restauration de l'utilisateur: " + (error as Error).message);
        } finally {
            setIsRestoring(false);
        }
    };

    const showSuccessMessage = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 5000);
    };

    const deletedUsers = users.filter(u => u.isSoftDeleted).length;

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                    <p className="text-slate-600">Chargement des utilisateurs...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-slate-900">Gestion des utilisateurs</h1>
                    <p className="text-slate-600">
                        Gérez les utilisateurs de la plateforme
                    </p>
                </div>

                <AlertMessages
                    successMessage={successMessage}
                    errorMessage={errorMessage}
                />

                <UserStatsCards
                    totalUsers={users.length - deletedUsers}
                    deletedUsers={deletedUsers}
                />

                <UserSearchBar
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                />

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
                                <UserListItem
                                    key={user.id}
                                    user={user}
                                    avatarUrl={avatarUrls[user.id]}
                                    onUserClick={handleUserClick}
                                    onContact={handleContactUser}
                                    onDelete={handleDeleteUser}
                                    onRestore={handleRestoreUser}
                                />
                            ))}
                        </div>

                        <PaginationControls
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </CardContent>
                </Card>

                <UserDetailsDialog
                    user={selectedUser}
                    avatarUrl={selectedUser ? avatarUrls[selectedUser.id] : undefined}
                    isOpen={isDetailsDialogOpen}
                    onOpenChange={setIsDetailsDialogOpen}
                />

                <ContactUserDialog
                    user={selectedUser}
                    isOpen={isContactDialogOpen}
                    onOpenChange={setIsContactDialogOpen}
                    onSendMessage={handleSendMessage}
                />

                <DeleteUserDialog
                    user={userToDelete}
                    isOpen={isDeleteDialogOpen}
                    onOpenChange={setIsDeleteDialogOpen}
                    deleteType={deleteType}
                    onDeleteTypeChange={setDeleteType}
                    onConfirm={confirmDelete}
                    isDeleting={isDeleting}
                />

                <RestoreUserDialog
                    user={userToRestore}
                    isOpen={isRestoreDialogOpen}
                    onOpenChange={setIsRestoreDialogOpen}
                    onConfirm={confirmRestore}
                    isRestoring={isRestoring}
                />
            </div>
        </div>
    );
};

export default AdminUserManagement;