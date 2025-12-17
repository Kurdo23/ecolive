import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Mail, Trash2, UserX, UserCheck } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';

interface UserListItemProps {
    user: User;
    avatarUrl?: string;
    onUserClick: (user: User) => void;
    onContact: (e: React.MouseEvent, user: User) => void;
    onDelete: (e: React.MouseEvent, user: User) => void;
    onRestore: (e: React.MouseEvent, user: User) => void;
}

export const UserListItem: React.FC<UserListItemProps> = ({
                                                              user,
                                                              avatarUrl,
                                                              onUserClick,
                                                              onContact,
                                                              onDelete,
                                                              onRestore
                                                          }) => {
    const getInitials = (firstName: string, lastName: string) => {
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    return (
        <div
            className={`flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors cursor-pointer ${
                user.isSoftDeleted ? 'opacity-60 bg-red-50/50' : ''
            }`}
            onClick={() => onUserClick(user)}
        >
            <div className="flex items-center gap-4 flex-1">
                <Avatar className="h-12 w-12">
                    <AvatarImage src={avatarUrl} alt={user.username} />
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                        {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-slate-900">{user.username}</h3>
                        {user.isSoftDeleted && (
                            <Badge className="bg-red-100 text-red-800">
                                <UserX className="h-3 w-3 mr-1" />
                                Désactivé
                            </Badge>
                        )}
                        {!user.isSoftDeleted}
                        {user.isAdmin && (
                            <Badge className="bg-purple-100 text-purple-800">Admin</Badge>
                        )}
                    </div>
                    <p className="text-sm text-slate-600">{user.email}</p>
                </div>
            </div>
            <div className="flex gap-2">
                {user.isSoftDeleted ? (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => onRestore(e, user)}
                        className="hover:bg-green-50 hover:text-green-600"
                    >
                        <UserCheck className="h-4 w-4 mr-2" />
                        Restaurer
                    </Button>
                ) : (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => onContact(e, user)}
                        className="hover:bg-blue-50 hover:text-blue-600"
                    >
                        <Mail className="h-4 w-4 mr-2" />
                        Contacter
                    </Button>
                )}
                <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => onDelete(e, user)}
                    className="hover:bg-red-50 hover:text-red-600"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};