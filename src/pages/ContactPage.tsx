import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, User, MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';

// Types
interface User {
    name: string;
    email: string;
    isConnected: boolean;
}

interface ContactFormData {
    name: string;
    email: string;
    subject: string;
    message: string;
}

interface FormErrors {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
}

// Composant principal
const ContactForm: React.FC = () => {
    // État utilisateur simulé (à remplacer par votre contexte/props)
    const [user, setUser] = useState<User | null>(null);

    const [formData, setFormData] = useState<ContactFormData>({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

    // Pré-remplir le formulaire si l'utilisateur est connecté
    useEffect(() => {
        if (user?.isConnected) {
            setFormData(prev => ({
                ...prev,
                name: user.name,
                email: user.email,
            }));
        }
    }, [user]);

    // Validation de l'email
    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Validation du formulaire
    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom est requis';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'L\'adresse email est requise';
        } else if (!isValidEmail(formData.email)) {
            newErrors.email = 'Format d\'email invalide';
        }

        if (!formData.subject.trim()) {
            newErrors.subject = 'L\'objet est requis';
        }

        if (!formData.message.trim()) {
            newErrors.message = 'Le message est requis';
        } else if (formData.message.trim().length < 10) {
            newErrors.message = 'Le message doit contenir au moins 10 caractères';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Gestion de la soumission
    const handleSubmit = async () => {
        setSubmitStatus('idle');

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // Appel à l'API backend pour envoyer l'email via Resend
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    subject: formData.subject,
                    message: formData.message,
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
                    setFormData({ name: '', email: '', subject: '', message: '' });
                } else {
                    setFormData(prev => ({ ...prev, subject: '', message: '' }));
                }
                setSubmitStatus('idle');
            }, 5000);

        } catch (error) {
            console.error('Erreur d\'envoi:', error);
            setSubmitStatus('error');
            setTimeout(() => setSubmitStatus('idle'), 5000);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Gestion des changements de champs
    const handleChange = (field: keyof ContactFormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        // Effacer l'erreur du champ modifié
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }));
        }
    };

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
                        <div className="space-y-6">
                            {/* Nom */}
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-foreground">
                                    Nom <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Votre nom complet"
                                        value={formData.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        className={`pl-10 bg-card ${errors.name ? 'border-destructive' : ''}`}
                                        disabled={user?.isConnected}
                                    />
                                </div>
                                {errors.name && (
                                    <p className="text-sm text-destructive">{errors.name}</p>
                                )}
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-foreground">
                                    Adresse email <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="votre.email@example.com"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        className={`pl-10 bg-card ${errors.email ? 'border-destructive' : ''}`}
                                        disabled={user?.isConnected}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-destructive">{errors.email}</p>
                                )}
                            </div>

                            {/* Objet */}
                            <div className="space-y-2">
                                <Label htmlFor="subject" className="text-foreground">
                                    Objet du message <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="subject"
                                        type="text"
                                        placeholder="Résumez votre demande en quelques mots"
                                        value={formData.subject}
                                        onChange={(e) => handleChange('subject', e.target.value)}
                                        className={`pl-10 bg-card ${errors.subject ? 'border-destructive' : ''}`}
                                    />
                                </div>
                                {errors.subject && (
                                    <p className="text-sm text-destructive">{errors.subject}</p>
                                )}
                            </div>

                            {/* Message */}
                            <div className="space-y-2">
                                <Label htmlFor="message" className="text-foreground">
                                    Message <span className="text-destructive">*</span>
                                </Label>
                                <Textarea
                                    id="message"
                                    placeholder="Décrivez votre question ou votre problème en détail..."
                                    value={formData.message}
                                    onChange={(e) => handleChange('message', e.target.value)}
                                    className={`min-h-[150px] bg-card ${errors.message ? 'border-destructive' : ''}`}
                                />
                                {errors.message && (
                                    <p className="text-sm text-destructive">{errors.message}</p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                    {formData.message.length} caractères (minimum 10)
                                </p>
                            </div>

                            {/* Bouton d'envoi */}
                            <div className="space-y-2">
                            <Button
                                onClick={handleSubmit}
                                className="w-full"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                                        Envoi en cours...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-4 h-4 mr-2" />
                                        Envoyer le message
                                    </>
                                )}
                            </Button>
                        </div>

            </div>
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