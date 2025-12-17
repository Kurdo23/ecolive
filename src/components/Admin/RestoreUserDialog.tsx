import React from 'react';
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
import { Loader2, UserCheck } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';

interface RestoreUserDialogProps {
    user: User | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
    isRestoring: boolean;
}

export const RestoreUserDialog: React.FC<RestoreUserDialogProps> = ({
                                                                        user,
                                                                        isOpen,
                                                                        onOpenChange,
                                                                        onConfirm,
                                                                        isRestoring
                                                                    }) => {
    if (!user) return null;

    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <UserCheck className="h-5 w-5 text-green-600" />
                        Restaurer cet utilisateur ?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-4">
                        <p>
                            Vous êtes sur le point de restaurer l'utilisateur "{user.username}".
                        </p>

                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex gap-3">
                                <UserCheck className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                                <div className="space-y-2">
                                    <div className="font-medium text-green-900">
                                        Restauration de l'utilisateur
                                    </div>
                                    <div className="text-sm text-green-700">
                                        L'utilisateur sera réactivé et pourra à nouveau :
                                        <ul className="list-disc list-inside mt-2 space-y-1">
                                            <li>Se connecter à la plateforme</li>
                                            <li>Accéder à ses données</li>
                                            <li>Recevoir des notifications</li>
                                            <li>Utiliser toutes les fonctionnalités</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isRestoring}>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        disabled={isRestoring}
                        className="bg-green-600 hover:bg-green-700"
                    >
                        {isRestoring ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Restauration...
                            </>
                        ) : (
                            <>
                                <UserCheck className="h-4 w-4 mr-2" />
                                Restaurer l'utilisateur
                            </>
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};