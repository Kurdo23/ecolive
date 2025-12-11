import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {Alert, AlertDescription} from '@/components/ui/alert'
import {Button} from '@/components/ui/button'
import {Trophy, Calendar, Target, Award,
    Plus,
    Pencil,
    Trash2,
    CheckCircle2,
} from 'lucide-react'

export default function AdminPageChallenge() {

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-7xl mx-auto space-y-6">

                {/* En-tête */}
                <div className="flex justify-between items-start">
                    <div className="space-y-2">
                        <h1 className="text-3xl font-bold text-slate-900">
                            Gestion des défis
                        </h1>
                        <p className="text-slate-600">
                            Créez, modifiez et gérez les défis disponibles pour les utilisateurs
                        </p>
                    </div>
                    <Button className="bg-green-600 hover:bg-green-700">
                        <Plus className="h-4 w-4 mr-2"/>
                        Nouveau défi
                    </Button>
                </div>

                {/* Message de succès (statique) */}
                <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600"/>
                    <AlertDescription className="text-green-800">
                        Le défi a été créé avec succès !
                    </AlertDescription>
                </Alert>

                {/* Statistiques */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Défis créés
                            </CardTitle>
                            <Trophy className="h-4 w-4 text-green-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Badges attribués
                            </CardTitle>
                            <Target className="h-4 w-4 text-blue-600"/>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">1</div>
                        </CardContent>
                    </Card>

                </div>

                {/* Liste des défis */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold text-slate-900">
                        Liste des défis (1)
                    </h2>

                    <div className="grid grid-cols-1 gap-4">

                        {/* Défi 1 */}
                        <Card className="hover:shadow-md transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="flex gap-3">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <CardTitle className="text-lg">
                                                    Transport vert
                                                </CardTitle>
                                                <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                                                    Actif
                                                </span>
                                            </div>
                                            <CardDescription>
                                                Privilégiez les transports en commun, le vélo ou la marche.
                                            </CardDescription>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button variant="outline" size="icon">
                                            <Pencil className="h-4 w-4"/>
                                        </Button>
                                        <Button variant="outline" size="icon">
                                            <Trash2 className="h-4 w-4"/>
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-slate-500"/>
                                        <span>Durée : <strong>2 semaines</strong></span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Trophy className="h-4 w-4 text-slate-500"/>
                                        <span>Objectif : Réduire de 50% la voiture</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Award className="h-4 w-4 text-slate-500"/>
                                        <span> Badge Éco-mobilité : 🚴 + 100 xp</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>


                    </div>
                </div>

            </div>
        </div>
    )
}
