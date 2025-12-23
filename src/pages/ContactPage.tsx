import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, User, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { useFormState } from '@/hooks/useFormState';
import { FormField } from '@/components/ui/form/FormField';
import { required, email, minLength } from '@/utils/validation';
import type { FormFieldConfig } from '@/types/form.types';

// Types
interface User {
    name: string;
    email: string;
    isConnected: boolean;
}

// Composant principal
const ContactForm: React.FC = () => {
    // État utilisateur simulé (à remplacer par votre contexte/props)
    const [user, setUser] = useState<User | null>(null);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Configuration des champs du formulaire
    const fields: FormFieldConfig[] = [
        {
            name: "name",
            label: "Nom",
            type: "text",
            placeholder: "Votre nom complet",
            required: true,
            disabled: user?.isConnected,
        },
        {
            name: "email",
            label: "Adresse email",
            type: "email",
            placeholder: "votre.email@example.com",
            required: true,
            disabled: user?.isConnected,
        },
        {
            name: "subject",
            label: "Objet du message",
            type: "text",
            placeholder: "Résumez votre demande en quelques mots",
            required: true,
        },
        {
            name: "message",
            label: "Message",
            type: "textarea",
            placeholder: "Décrivez votre question ou votre problème en détail...",
            rows: 6,
            required: true,
        },
    ];

    // Configuration du formulaire
    const form = useFormState({
        initialValues: {
            name: "",
            email: "",
            subject: "",
            message: "",
        },
        validationRules: {
            name: [required("Le nom est requis")],
            email: [required("L'adresse email est requise"), email("Format d'email invalide")],
            subject: [required("L'objet est requis")],
            message: [required("Le message est requis"), minLength(10, "Le message doit contenir au moins 10 caractères")],
        },
        onSubmit: async (values) => {
            setSubmitStatus('idle');

            try {
                // Appel à l'API backend pour envoyer l'email via Resend
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: values.name,
                        email: values.email,
                        subject: values.subject,
                        message: values.message,
                    }),
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || 'Erreur lors de l\'envoi');
                }

                setSubmitStatus('success');

                // Réinitialiser le formulaire après succès
                setTimeout(() => {
                    if (!user?.isConnected) {
                        form.reset();
                    } else {
                        form.setMultipleValues({ subject: '', message: '' });
                    }
                    setSubmitStatus('idle');
                }, 5000);

            } catch (error) {
                console.error('Erreur d\'envoi:', error);
                setSubmitStatus('error');
                setTimeout(() => setSubmitStatus('idle'), 5000);
            }
        },
    });

    // Pré-remplir le formulaire si l'utilisateur est connecté
    useEffect(() => {
        if (user?.isConnected) {
            form.setMultipleValues({
                name: user.name,
                email: user.email,
            });
        }
    }, [user]);

    return (
        <div className="min-h-screen bg-background p-4 md:p-8">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-foreground mb-2">Contactez-nous</h1>
                    <p className="text-muted-foreground">
                        Une question ? Un problème ? Envoyez-nous un message, nous vous répondrons dans les plus brefs délais.
                    </p>
                </div>

                {/* Simulateur de connexion (pour démo) */}
                <Card className="mb-6 bg-card border-border">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <User className="w-5 h-5 text-primary" />
                                <span className="text-sm font-medium text-foreground">
                  {user?.isConnected ? `Connecté en tant que ${user.name}` : 'Non connecté'}
                </span>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    if (user?.isConnected) {
                                        setUser(null);
                                    } else {
                                        setUser({
                                            name: 'Jean Dupont',
                                            email: 'jean.dupont@example.com',
                                            isConnected: true,
                                        });
                                    }
                                }}
                            >
                                {user?.isConnected ? 'Se déconnecter' : 'Se connecter (démo)'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Messages de statut */}
                {submitStatus === 'success' && (
                    <Alert className="mb-6 bg-card border-primary/20">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        <AlertDescription className="text-foreground">
                            Votre message a bien été envoyé. Nous vous répondrons dans les plus brefs délais.
                        </AlertDescription>
                    </Alert>
                )}

                {submitStatus === 'error' && (
                    <Alert className="mb-6 bg-destructive/10 border-destructive/20">
                        <AlertCircle className="h-4 w-4 text-destructive" />
                        <AlertDescription className="text-destructive">
                            Échec de l'envoi, veuillez réessayer plus tard.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Formulaire */}
                <Card className="bg-card border-border">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-foreground">
                            <Mail className="w-5 h-5" />
                            Formulaire de contact
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Tous les champs sont obligatoires
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={form.handleSubmit} className="space-y-6">
                            {/* Champs du formulaire */}
                            {fields.map((field) => (
                                <FormField
                                    key={field.name}
                                    config={field}
                                    value={form.values[field.name]}
                                    error={form.errors[field.name]}
                                    onChange={(value) => form.setValue(field.name, value)}
                                />
                            ))}

                            {/* Compteur de caractères pour le message */}
                            <p className="text-xs text-muted-foreground">
                                {(form.values.message as string || '').length} caractères (minimum 10)
                            </p>

                            {/* Bouton d'envoi */}
                            <Button
                                type="submit"
                                className="w-full"
                                disabled={form.isSubmitting}
                            >
                                {form.isSubmitting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                        Envoi en cours...
                                    </>
                                ) : (
                                    <>
                                        <MessageSquare className="w-4 h-4 mr-2" />
                                        Envoyer le message
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Footer informations */}
                <div className="mt-8 text-center text-sm text-muted-foreground">
                    <p>Vous pouvez également nous contacter par email à :
                        <a href="mailto:contact@ecolive.com" className="text-primary hover:underline ml-1">
                            contact@ecolive.com
                        </a>
                    </p>
                </div>
            </div>
        </div>
        );
    };

export default ContactForm;