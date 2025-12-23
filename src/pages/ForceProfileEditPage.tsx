import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/useUserRepoStore.ts';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

/**
 * Page de modification forcée du profil
 * Affichée lorsqu'un utilisateur a été signalé et doit modifier son profil
 */
const ForceProfileEditPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { updateUser, currentUser } = useUserStore();

    const [name, setName] = useState(currentUser?.name || '');
    const [lastname, setLastname] = useState(currentUser?.lastname || '');
    const [username, setUsername] = useState(currentUser?.username || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const reason = location.state?.reason || 'Contenu de profil inapproprié détecté';

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentUser) {
            toast.error('Utilisateur non connecté');
            return;
        }

        // Validation
        if (!name.trim() || !username.trim()) {
            toast.error('Le prénom et le pseudo sont requis');
            return;
        }

        setIsSubmitting(true);

        try {
            // Mettre à jour le profil et débloquer
            const updatedUser = {
                ...currentUser,
                name: name.trim(),
                lastname: lastname.trim(),
                username: username.trim(),
                profile_modification_required: false,
                profile_modification_reason: undefined
            };

            await updateUser(updatedUser);

            toast.success('Profil mis à jour avec succès');

            // Rediriger vers l'accueil
            setTimeout(() => {
                navigate('/');
            }, 1000);
        } catch (error) {
            console.error('Erreur mise à jour profil:', error);
            toast.error('Erreur lors de la mise à jour du profil');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 p-4">
            <Card className="max-w-md w-full shadow-2xl border-2 border-red-200">
                <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-4">
                        <div className="p-4 bg-red-100 rounded-full">
                            <AlertTriangle className="h-12 w-12 text-red-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-red-700">
                        Modification de profil requise
                    </CardTitle>
                    <CardDescription className="text-base mt-2 text-gray-700">
                        {reason}
                    </CardDescription>
                    <p className="text-sm text-gray-600 mt-2">
                        Veuillez modifier vos informations de profil pour continuer à utiliser la plateforme.
                    </p>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Prénom <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                maxLength={50}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="Votre prénom"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="lastname"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Nom
                            </label>
                            <input
                                id="lastname"
                                type="text"
                                value={lastname}
                                onChange={(e) => setLastname(e.target.value)}
                                maxLength={50}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="Votre nom (optionnel)"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="username"
                                className="block text-sm font-medium text-gray-700 mb-1"
                            >
                                Pseudo <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                maxLength={30}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                placeholder="Votre pseudo"
                            />
                        </div>

                        <div className="pt-4">
                            <Button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition-colors"
                            >
                                {isSubmitting ? 'Mise à jour...' : 'Valider les modifications'}
                            </Button>
                        </div>

                        <p className="text-xs text-center text-gray-500 mt-4">
                            En validant, votre profil sera réanalysé automatiquement.
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default ForceProfileEditPage;
