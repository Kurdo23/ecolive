import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';

interface ContactUserDialogProps {
    user: User | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSendMessage: (user: User) => void;
}

export const ContactUserDialog: React.FC<ContactUserDialogProps> = ({
                                                                        user,
                                                                        isOpen,
                                                                        onOpenChange,
                                                                        onSendMessage
                                                                    }) => {
    if (!user) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Contacter l'utilisateur</DialogTitle>
                    <DialogDescription>
                        Envoyer un message à {user.username}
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
                        <Button variant="outline" onClick={() => onOpenChange(false)}>
                            Annuler
                        </Button>
                        <Button
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={() => {
                                onSendMessage(user);
                                onOpenChange(false);
                            }}
                        >
                            <Mail className="h-4 w-4 mr-2" />
                            Envoyer
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};