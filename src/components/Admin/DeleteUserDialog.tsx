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
import { Loader2 } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';

interface DeleteUserDialogProps {
    user: User | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    deleteType: 'soft' | 'hard';
    onDeleteTypeChange: (type: 'soft' | 'hard') => void;
    onConfirm: () => void;
    isDeleting: boolean;
}

export const DeleteUserDialog: React.FC<DeleteUserDialogProps> = ({
                                                                      user,
                                                                      isOpen,
                                                                      onOpenChange,
                                                                      deleteType,
                                                                      onDeleteTypeChange,
                                                                      onConfirm,
                                                                      isDeleting
                                                                  }) => {
    if (!user) return null;

    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer cet utilisateur ?</AlertDialogTitle>
                    <AlertDialogDescription className="space-y-4">
                        <p>
                            Vous êtes sur le point de supprimer l'utilisateur "{user.username}".
                        </p>

                        <div className="space-y-3 pt-2">
                            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
                                <input
                                    type="radio"
                                    name="deleteType"
                                    value="soft"
                                    checked={deleteType === 'soft'}
                                    onChange={(e) => onDeleteTypeChange(e.target.value as 'soft')}
                                    className="w-4 h-4"
                                />
                                <div className="flex-1">
                                    <div className="font-medium text-slate-900">Désactivation (recommandé)</div>
                                    <div className="text-sm text-slate-600">
                                        L'utilisateur sera masqué mais ses données seront conservées.
                                        Vous pourrez le réactiver plus tard.
                                    </div>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 border-red-200">
                                <input
                                    type="radio"
                                    name="deleteType"
                                    value="hard"
                                    checked={deleteType === 'hard'}
                                    onChange={(e) => onDeleteTypeChange(e.target.value as 'hard')}
                                    className="w-4 h-4"
                                />
                                <div className="flex-1">
                                    <div className="font-medium text-red-900">Suppression définitive</div>
                                    <div className="text-sm text-red-600">
                                        ⚠️ ATTENTION : Cette action est irréversible. Toutes les données
                                        de l'utilisateur seront définitivement supprimées.
                                    </div>
                                </div>
                            </label>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className={deleteType === 'hard' ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'}
                    >
                        {isDeleting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Suppression...
                            </>
                        ) : (
                            deleteType === 'soft' ? 'Désactiver' : 'Supprimer définitivement'
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};