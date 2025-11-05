import { Link } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const HomePage = () => {
    return (
        <section className="space-y-10">
            <div className="text-center space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                    Mesurez, comprenez, <span className="text-emerald-500">réduisez</span> votre empreinte carbone
                </h1>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                    EcoLive vous aide à estimer votre empreinte, à suivre vos progrès et à relever des défis motivants.
                </p>

                <div className="flex gap-3 justify-center">
                    {/* S’inscrire : noir → blanc au hover */}
                    <Button
                        asChild
                        size="lg"
                        className="bg-black text-white border border-black hover:bg-white hover:text-black transition-colors"
                    >
                        <Link to="/signup">S’inscrire</Link>
                    </Button>

                    {/* Classement : blanc → noir au hover */}
                    <Button
                        asChild
                        size="lg"
                        className="bg-white text-black border border-black hover:bg-black hover:text-white transition-colors"
                    >
                        <Link to="/ranking">Voir le classement</Link>
                    </Button>
                </div>

            </div>

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6">
                    <h3 className="font-semibold text-lg mb-2">Comprendre</h3>
                    <p className="text-sm text-muted-foreground">
                        Un questionnaire initial estime votre empreinte (transport, logement, alimentation, …).
                    </p>
                </Card>
                <Card className="p-6">
                    <h3 className="font-semibold text-lg mb-2">Agir</h3>
                    <p className="text-sm text-muted-foreground">
                        Des conseils classés par impact et effort pour prioriser vos actions.
                    </p>
                </Card>
                <Card className="p-6">
                    <h3 className="font-semibold text-lg mb-2">Se motiver</h3>
                    <p className="text-sm text-muted-foreground">
                        Défis, badges et classement pour rester engagé dans la durée.
                    </p>
                </Card>
            </div>
        </section>
    );
};

export default HomePage;
