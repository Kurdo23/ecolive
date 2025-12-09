import {Link, type Params, useLocation, useParams} from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbConfig {
    [key: string]: string | ((params: Readonly<Params<string>>) => string);
}

const breadcrumbNames: BreadcrumbConfig = {
    dashboard: "Tableau de bord",
    ranking: "Classement",
    signin: "Connexion",
    signup: "Inscription",
    profil: "Profil",
    profilData: "Données du profil",
    groups: "Groupes",
    create: "Créer un groupe",
    "questionary-intro": "Introduction au questionnaire",
    questionary: "Questionnaire",
    summary: "Résumé",
    setUpProfil: "Configuration du profil",
    adminChallenge: "Gestion des défis",
    adminDashboard: "Tableau de bord Admin",
    adminGroup: "Gestion des groupes",
    adminUser: "Gestion des utilisateurs",
};

export default function Breadcrumb() {
    const location = useLocation();
    const params = useParams();

    const pathnames = location.pathname.split("/").filter((x) => x);

    if (pathnames.length === 0) {
        return null;
    }

    const generateBreadcrumbLabel = (segment: string): string => {
        if (!isNaN(Number(segment))) {
            return `Détails`;
        }

        const config = breadcrumbNames[segment];
        if (typeof config === "function") {
            return config(params);
        }
        return config || segment;
    };

    return (
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <Link
                to="/"
                className="flex items-center hover:text-foreground transition-colors"
            >
                <Home className="h-4 w-4" />
                <span className="sr-only">Accueil</span>
            </Link>

            {pathnames.map((segment, index) => {
                const path = `/${pathnames.slice(0, index + 1).join("/")}`;
                const isLast = index === pathnames.length - 1;
                const label = generateBreadcrumbLabel(segment);

                return (
                    <div key={path} className="flex items-center space-x-2">
                        <ChevronRight className="h-4 w-4" />
                        {isLast ? (
                            <span className="font-medium text-foreground">
                                {label}
                            </span>
                        ) : (
                            <Link
                                to={path}
                                className="hover:text-foreground transition-colors"
                            >
                                {label}
                            </Link>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}
