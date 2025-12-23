import React, { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Mail, Loader2 } from 'lucide-react';
import type { User } from '@/domain/interfaces/User.ts';
import type { SendNotificationPayload } from '@/domain/interfaces/SendNotificationPayload.ts';
import { useNotificationStore } from '@/store/useNotificationStore';
import { useFormState } from '@/hooks/useFormState';
import { FormField } from '@/components/ui/form/FormField';
import { required } from '@/utils/validation';
import type { FormFieldConfig } from '@/types/form.types';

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
    const notificationStore = useNotificationStore();
    const sendNotification = notificationStore?.sendNotification;
    const isLoadingAction = notificationStore?.isLoadingAction || false;

    const [error, setError] = useState<string>('');

    if (!user) return null;

    // Configuration des champs
    const fields: FormFieldConfig[] = [
        {
            name: "subject",
            label: "Objet",
            type: "text",
            placeholder: "Objet du message",
            required: true,
        },
        {
            name: "message",
            label: "Message",
            type: "textarea",
            placeholder: "Votre message...",
            rows: 6,
            required: true,
        },
    ];

    // Hook de formulaire
    const form = useFormState({
        initialValues: {
            subject: "",
            message: "",
        },
        validationRules: {
            subject: [required("Veuillez saisir un objet")],
            message: [required("Veuillez saisir un message")],
        },
        onSubmit: async (values) => {
            // Vérifier que sendNotification existe
            if (!sendNotification || typeof sendNotification !== 'function') {
                console.error('sendNotification is not available in store:', notificationStore);
                setError('Erreur : fonction d\'envoi non disponible');
                return;
            }

            setError('');

            try {
                const payload: SendNotificationPayload = {
                    recipientId: user.id,
                    subject: (values.subject as string).trim(),
                    message: (values.message as string).trim(),
                    type: 'admin_message' as const,
                };

                console.log('Payload envoyé:', payload);
                console.log('User complet:', user);

                // Envoyer la notification via le store
                await sendNotification(payload);

                // Callback de succès
                onSendMessage(user, values.subject as string, values.message as string);

                // Réinitialiser et fermer
                form.reset();
                onOpenChange(false);
            } catch (err) {
                console.error('Erreur lors de l\'envoi:', err);
                setError(err instanceof Error ? err.message : 'Erreur lors de l\'envoi');
            }
        },
    });

    const handleClose = () => {
        form.reset();
        setError('');
        onOpenChange(false);
    };

    const isDisabled = isLoadingAction || form.isSubmitting;

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Contacter l'utilisateur</DialogTitle>
                    <DialogDescription>
                        Envoyer un message à {user.username}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit} className="space-y-4">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
                            {error}
                        </div>
                    )}

                    {/* Champs du formulaire */}
                    {fields.map((field) => (
                        <FormField
                            key={field.name}
                            config={{ ...field, disabled: isDisabled }}
                            value={form.values[field.name]}
                            error={form.errors[field.name]}
                            onChange={(value) => form.setValue(field.name, value)}
                        />
                    ))}

                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isDisabled}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700"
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
                </form>
            </DialogContent>
        </Dialog>
    );
};