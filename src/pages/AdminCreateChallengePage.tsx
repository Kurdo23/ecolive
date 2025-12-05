import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, /*CardFooter*/ } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Plus, Pencil, Trash2, Trophy, Calendar, Target, Award, /*AlertCircle,*/ CheckCircle2 } from 'lucide-react';

interface Challenge {
    id: string;
    title: string;
    description: string;
    category: string;
    duration: number;
    durationUnit: 'jours' | 'semaines' | 'mois';
    objective: string;
    reward: string;
    participants: number;
    status: 'active' | 'draft' | 'completed';
    startDate: string;
}

const initialChallenges: Challenge[] = [
    {
        id: '1',
        title: 'Transport vert',
        description: 'Privilégiez les transports en commun, le vélo ou la marche pendant toute la durée du défi.',
        category: 'transport',
        duration: 2,
        durationUnit: 'semaines',
        objective: 'Réduire de 50% l\'utilisation de la voiture personnelle',
        reward: 'Badge "Éco-mobilité" + 100 points',
        participants: 156,
        status: 'active',
        startDate: '2025-11-01',
    },
    {
        id: '2',
        title: 'Alimentation locale',
        description: 'Consommez uniquement des produits locaux et de saison.',
        category: 'alimentation',
        duration: 1,
        durationUnit: 'mois',
        objective: 'Acheter 100% de produits locaux',
        reward: 'Badge "Locavore" + 150 points',
        participants: 134,
        status: 'active',
        startDate: '2025-11-05',
    },
    {
        id: '3',
        title: 'Zéro déchet',
        description: 'Réduisez vos déchets au maximum en privilégiant le réutilisable.',
        category: 'consommation',
        duration: 3,
        durationUnit: 'semaines',
        objective: 'Réduire ses déchets de 80%',
        reward: 'Badge "Zéro Gaspillage" + 200 points',
        participants: 198,
        status: 'active',
        startDate: '2025-10-28',
    },
];

const categories = [
    { value: 'transport', label: 'Transport' },
    { value: 'alimentation', label: 'Alimentation' },
    { value: 'energie', label: 'Énergie' },
    { value: 'consommation', label: 'Consommation' },
    { value: 'dechets', label: 'Déchets' },
];

const AdminChallengeManagement: React.FC = () => {
    const [challenges, setChallenges] = useState<Challenge[]>(initialChallenges);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
    const [successMessage, setSuccessMessage] = useState<string>('');

    const [formData, setFormData] = useState<Partial<Challenge>>({
        title: '',
        description: '',
        category: '',
        duration: 1,
        durationUnit: 'semaines',
        objective: '',
        reward: '',
        status: 'draft',
    });

    const handleInputChange = (field: keyof Challenge, value: string | number) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            category: '',
            duration: 1,
            durationUnit: 'semaines',
            objective: '',
            reward: '',
            status: 'draft',
        });
    };

    const handleCreateChallenge = () => {
        const newChallenge: Challenge = {
            id: Date.now().toString(),
            title: formData.title || '',
            description: formData.description || '',
            category: formData.category || '',
            duration: formData.duration || 1,
            durationUnit: formData.durationUnit || 'semaines',
            objective: formData.objective || '',
            reward: formData.reward || '',
            participants: 0,
            status: formData.status as 'active' | 'draft' | 'completed' || 'draft',
            startDate: new Date().toISOString().split('T')[0],
        };

        setChallenges(prev => [...prev, newChallenge]);
        setIsCreateDialogOpen(false);
        resetForm();
        showSuccessMessage('Le défi a été créé avec succès !');
    };

    const handleEditChallenge = () => {
        if (!selectedChallenge) return;

        setChallenges(prev =>
            prev.map(challenge =>
                challenge.id === selectedChallenge.id
                    ? { ...challenge, ...formData }
                    : challenge
            )
        );

        setIsEditDialogOpen(false);
        setSelectedChallenge(null);
        resetForm();
        showSuccessMessage('Le défi a été modifié avec succès !');
    };

    const handleDeleteChallenge = () => {
        if (!selectedChallenge) return;

        setChallenges(prev => prev.filter(challenge => challenge.id !== selectedChallenge.id));
        setIsDeleteDialogOpen(false);
        setSelectedChallenge(null);
        showSuccessMessage('Le défi a été supprimé avec succès !');
    };

    const openEditDialog = (challenge: Challenge) => {
        setSelectedChallenge(challenge);
        setFormData(challenge);
        setIsEditDialogOpen(true);
    };

    const openDeleteDialog = (challenge: Challenge) => {
        setSelectedChallenge(challenge);
        setIsDeleteDialogOpen(true);
    };

    const showSuccessMessage = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 5000);
    };

    const getStatusBadge = (status: string) => {
        const styles = {
            active: 'bg-green-100 text-green-800',
            draft: 'bg-gray-100 text-gray-800',
            completed: 'bg-blue-100 text-blue-800',
        };
        const labels = {
            active: 'Actif',
            draft: 'Brouillon',
            completed: 'Terminé',
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
        );
    };

    const getCategoryIcon = (category: string) => {
        const icons: { [key: string]: string } = {
            transport: '🚴',
            alimentation: '🥗',
            energie: '⚡',
            consommation: '🛒',
            dechets: '♻️',
        };
        return icons[category] || '🎯';
    };

    // TODO create card component
    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* En-tête */}
                <div className="flex justify-between items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold text-slate-900">Gestion des défis</h1>
                        <p className="text-slate-600">
                            Créez, modifiez et gérez les défis disponibles pour les utilisateurs
                        </p>
                    </div>
                    <Button onClick={() => setIsCreateDialogOpen(true)} className="bg-green-600 hover:bg-green-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Nouveau défi
                    </Button>
                </div>

                {/* Message de succès */}
                {successMessage && (
                    <Alert className="bg-green-50 border-green-200">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
                    </Alert>
                )}

                {/* Statistiques rapides */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">


                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Défis actifs</CardTitle>
                            <Trophy className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{challenges.filter(c => c.status === 'active').length}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total participants</CardTitle>
                            <Target className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {challenges.reduce((sum, c) => sum + c.participants, 0)}
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Brouillons</CardTitle>
                            <Calendar className="h-4 w-4 text-gray-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{challenges.filter(c => c.status === 'draft').length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Liste des défis */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-slate-900">Liste des défis ({challenges.length})</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {challenges.map(challenge => (
                            <Card key={challenge.id} className="hover:shadow-md transition-shadow">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-start gap-3 flex-1">
                                            <div className="text-3xl">{getCategoryIcon(challenge.category)}</div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <CardTitle className="text-lg">{challenge.title}</CardTitle>
                                                    {getStatusBadge(challenge.status)}
                                                </div>
                                                <CardDescription>{challenge.description}</CardDescription>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => openEditDialog(challenge)}
                                                className="hover:bg-blue-50 hover:text-blue-600"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => openDeleteDialog(challenge)}
                                                className="hover:bg-red-50 hover:text-red-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-slate-500" />
                                            <span className="text-slate-600">
                        Durée: <strong>{challenge.duration} {challenge.durationUnit}</strong>
                      </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Target className="h-4 w-4 text-slate-500" />
                                            <span className="text-slate-600">
                        <strong>{challenge.participants}</strong> participants
                      </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Trophy className="h-4 w-4 text-slate-500" />
                                            <span className="text-slate-600">Objectif: {challenge.objective}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Award className="h-4 w-4 text-slate-500" />
                                            <span className="text-slate-600">{challenge.reward}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Dialog de création */}
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Créer un nouveau défi</DialogTitle>
                            <DialogDescription>
                                Remplissez les informations pour créer un défi qui sera visible par les utilisateurs.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="title">Titre du défi *</Label>
                                <Input
                                    id="title"
                                    placeholder="Ex: Transport vert"
                                    value={formData.title}
                                    onChange={(e) => handleInputChange('title', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description *</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Décrivez le défi en détail..."
                                    value={formData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Catégorie *</Label>
                                <Select value={formData.category} onValueChange={(value: string | number) => handleInputChange('category', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionnez une catégorie" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map(cat => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="duration">Durée *</Label>
                                    <Input
                                        id="duration"
                                        type="number"
                                        min="1"
                                        value={formData.duration}
                                        onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="durationUnit">Unité</Label>
                                    <Select value={formData.durationUnit} onValueChange={(value: string | number) => handleInputChange('durationUnit', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="jours">Jours</SelectItem>
                                            <SelectItem value="semaines">Semaines</SelectItem>
                                            <SelectItem value="mois">Mois</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="objective">Objectif *</Label>
                                <Input
                                    id="objective"
                                    placeholder="Ex: Réduire de 50% l'utilisation de la voiture"
                                    value={formData.objective}
                                    onChange={(e) => handleInputChange('objective', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="reward">Récompense *</Label>
                                <Input
                                    id="reward"
                                    placeholder="Ex: Badge 'Éco-mobilité' + 100 points"
                                    value={formData.reward}
                                    onChange={(e) => handleInputChange('reward', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="status">Statut</Label>
                                <Select value={formData.status} onValueChange={(value: string | number) => handleInputChange('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Brouillon</SelectItem>
                                        <SelectItem value="active">Actif</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => { setIsCreateDialogOpen(false); resetForm(); }}>
                                Annuler
                            </Button>
                            <Button onClick={handleCreateChallenge} className="bg-green-600 hover:bg-green-700">
                                Créer le défi
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de modification */}
                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Modifier le défi</DialogTitle>
                            <DialogDescription>
                                Modifiez les informations du défi.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-title">Titre du défi</Label>
                                <Input
                                    id="edit-title"
                                    value={formData.title}
                                    onChange={(e) => handleInputChange('title', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description</Label>
                                <Textarea
                                    id="edit-description"
                                    value={formData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    rows={3}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-category">Catégorie</Label>
                                <Select value={formData.category} onValueChange={(value: string | number) => handleInputChange('category', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {categories.map(cat => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-duration">Durée</Label>
                                    <Input
                                        id="edit-duration"
                                        type="number"
                                        min="1"
                                        value={formData.duration}
                                        onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-durationUnit">Unité</Label>
                                    <Select value={formData.durationUnit} onValueChange={(value: string | number) => handleInputChange('durationUnit', value)}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="jours">Jours</SelectItem>
                                            <SelectItem value="semaines">Semaines</SelectItem>
                                            <SelectItem value="mois">Mois</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-objective">Objectif</Label>
                                <Input
                                    id="edit-objective"
                                    value={formData.objective}
                                    onChange={(e) => handleInputChange('objective', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-reward">Récompense</Label>
                                <Input
                                    id="edit-reward"
                                    value={formData.reward}
                                    onChange={(e) => handleInputChange('reward', e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-status">Statut</Label>
                                <Select value={formData.status} onValueChange={(value: string | number) => handleInputChange('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Brouillon</SelectItem>
                                        <SelectItem value="active">Actif</SelectItem>
                                        <SelectItem value="completed">Terminé</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => { setIsEditDialogOpen(false); setSelectedChallenge(null); resetForm(); }}>
                                Annuler
                            </Button>
                            <Button onClick={handleEditChallenge} className="bg-blue-600 hover:bg-blue-700">
                                Enregistrer
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Dialog de confirmation de suppression */}
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer ce défi ?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Cette action est irréversible. Le défi "{selectedChallenge?.title}" sera définitivement supprimé
                                et ne sera plus accessible aux utilisateurs.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => { setIsDeleteDialogOpen(false); setSelectedChallenge(null); }}>
                                Annuler
                            </AlertDialogCancel>
                            <AlertDialogAction onClick={handleDeleteChallenge} className="bg-red-600 hover:bg-red-700">
                                Supprimer
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
        </div>
    );
};

export default AdminChallengeManagement;