import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Loader2 } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';
import type { SendNotificationPayload } from '@/domain/interfaces/SendNotificationPayload.ts';
import { useNotificationStore } from '@/store/useNotificationStore';

interface ContactUserDialogProps {
    user: User | null;
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSendMessage: (user: User, subject: string, message: string) => void;
}

export const ContactUserDialog: React.FC<ContactUserDialogProps> = ({
                                                                        user,
                                                                        isOpen,
                                                                        onOpenChange,
                                                                        onSendMessage
                                                                    }) => {
    // Destructuration avec vérification
    const notificationStore = useNotificationStore();
    const sendNotification = notificationStore?.sendNotification;
    const isLoadingAction = notificationStore?.isLoadingAction || false;

    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState<string>('');
    const [isSending, setIsSending] = useState(false);

    if (!user) return null;

    const handleSend = async () => {
        // Validation
        if (!subject.trim()) {
            setError('Veuillez saisir un objet');
            return;
        }
        if (!message.trim()) {
            setError('Veuillez saisir un message');
            return;
        }

        // Vérifier que sendNotification existe
        if (!sendNotification || typeof sendNotification !== 'function') {
            console.error('sendNotification is not available in store:', notificationStore);
            setError('Erreur : fonction d\'envoi non disponible');
            return;
        }

        setError('');
        setIsSending(true);

        try {
            const payload: SendNotificationPayload = {
                recipientId: user.id,
                subject: subject.trim(),
                message: message.trim(),
                type: 'admin_message' as const,
            };

            console.log('Payload envoyé:', payload);
            console.log('User complet:', user);

            // Envoyer la notification via le store
            await sendNotification(payload);

            // Callback de succès
            onSendMessage(user, subject, message);

            // Réinitialiser et fermer
            setSubject('');
            setMessage('');
            onOpenChange(false);
        } catch (err) {
            console.error('Erreur lors de l\'envoi:', err);
            setError(err instanceof Error ? err.message : 'Erreur lors de l\'envoi');
        } finally {
            setIsSending(false);
        }
    };

    const handleClose = () => {
        setSubject('');
        setMessage('');
        setError('');
        onOpenChange(false);
    };

    const isDisabled = isLoadingAction || isSending;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Contacter l'utilisateur</DialogTitle>
                    <DialogDescription>
                        Envoyer un message à {user.username}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Objet</label>
                        <Input
                            placeholder="Objet du message"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            disabled={isDisabled}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Message</label>
                        <textarea
                            className="w-full min-h-[120px] px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                            placeholder="Votre message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={isDisabled}
                        />
                    </div>

                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={handleClose}
                            disabled={isDisabled}
                        >
                            Annuler
                        </Button>
                        <Button
                            className="bg-blue-600 hover:bg-blue-700"
                            onClick={handleSend}
                            disabled={isDisabled}
                        >
                            {isDisabled ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Envoi...
                                </>
                            ) : (
                                <>
                                    <Mail className="h-4 w-4 mr-2" />
                                    Envoyer
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};