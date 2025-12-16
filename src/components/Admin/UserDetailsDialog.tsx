import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Mail, Calendar, Trophy, CheckCircle2 } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';

interface UserDetailsDialogProps {
    user: User | null;
    avatarUrl?: string;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
}

export const UserDetailsDialog: React.FC<UserDetailsDialogProps> = ({
                                                                        user,
                                                                        avatarUrl,
                                                                        isOpen,
                                                                        onOpenChange
                                                                    }) => {
    if (!user) return null;

    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            active: 'bg-green-100 text-green-800',
            inactive: 'bg-gray-100 text-gray-800',
        };
        const labels = {
            active: 'Actif',
            inactive: 'Inactif',
        };
        return (
            <Badge className={styles[status as keyof typeof styles]}>
                {labels[status as keyof typeof labels]}
            </Badge>
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Détails de l'utilisateur</DialogTitle>
                    <DialogDescription>
                        Informations complètes du profil
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-6">
                    <div className="flex items-start gap-4 pb-4 border-b">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={avatarUrl} alt={user.username} />
                            <AvatarFallback className="bg-blue-100 text-blue-600 text-2xl">
                                {getInitials(user.firstName, user.lastName)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-900 mb-1">
                                {user.firstName} {user.lastName}
                            </h3>
                            <p className="text-slate-600 mb-2">@{user.username}</p>
                            <div className="flex gap-2">
                                {getStatusBadge(user.status)}
                                {user.isAdmin && (
                                    <Badge className="bg-purple-100 text-purple-800">Admin</Badge>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="font-semibold text-slate-900">Informations de contact</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3">
                                <Mail className="h-5 w-5 text-slate-400" />
                                <div>
                                    <p className="text-xs text-slate-500">Email</p>
                                    <p className="text-sm font-medium">{user.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Calendar className="h-5 w-5 text-slate-400" />
                                <div>
                                    <p className="text-xs text-slate-500">Membre depuis</p>
                                    <p className="text-sm font-medium">
                                        {new Date(user.joinDate).toLocaleDateString('fr-FR')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="font-semibold text-slate-900">Statistiques</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                    <Trophy className="h-4 w-4 text-blue-600" />
                                    <p className="text-xs text-blue-600 font-medium">Points XP</p>
                                </div>
                                <p className="text-2xl font-bold text-blue-900">{user.points}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-1">
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <p className="text-xs text-green-600 font-medium">Premier login</p>
                                </div>
                                <p className="text-lg font-bold text-green-900">
                                    {user.firstLogin ? 'Oui' : 'Non'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600">
                            Dernière connexion : <span className="font-medium">
                                {new Date(user.lastLogin).toLocaleDateString('fr-FR')}
                            </span>
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};