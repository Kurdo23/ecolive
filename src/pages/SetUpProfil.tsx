import { NavLink, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import type { UserProfil } from "@/domain/interfaces/UserProfil.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { toast } from "sonner";
import { useFormState } from "@/hooks/useFormState";
import { FormField } from "@/components/ui/form/FormField";
import { Button } from "@/components/ui/button";
import { required, minLength } from "@/utils/validation";
import type { FormFieldConfig } from "@/types/form.types";

function SetUpProfil() {
    const addUser = useUserStore((state) => state.addUser);
    const navigate = useNavigate();

    // Configuration des champs du formulaire
    const fields: FormFieldConfig[] = [
        {
            name: "nom",
            label: "Nom",
            type: "text",
            placeholder: "Nom",
            required: true,
        },
        {
            name: "prenom",
            label: "Prénom",
            type: "text",
            placeholder: "Prénom",
            required: true,
        },
        {
            name: "pseudo",
            label: "Pseudo",
            type: "text",
            placeholder: "Pseudo",
            required: true,
        },
    ];

    // Configuration du formulaire
    const form = useFormState({
        initialValues: {
            nom: "",
            prenom: "",
            pseudo: "",
        },
        validationRules: {
            nom: [required("Le nom est requis"), minLength(2, "Le nom doit contenir au moins 2 caractères")],
            prenom: [required("Le prénom est requis"), minLength(2, "Le prénom doit contenir au moins 2 caractères")],
            pseudo: [required("Le pseudo est requis"), minLength(3, "Le pseudo doit contenir au moins 3 caractères")],
        },
        onSubmit: async (values) => {
            const userProfil: UserProfil = {
                idUser: "",
                name: values.prenom as string,
                lastname: values.nom as string,
                username: values.pseudo as string,
                email: "",
                avatar: "",
                isadmin: false,
                dateinscription: new Date(),
                lastmodified: new Date(),
                last_sign_in_at: new Date(),
                isSoftDelete: false,
                xp: 0,
                first_login: false
            };

            try {
                const success = await addUser(userProfil);
                if (success) {
                    toast.success("Profil créé avec succès !");
                    navigate("/");
                } else {
                    toast.error("Erreur lors de la création du profil. Veuillez réessayer.");
                }
            } catch {
                toast.error("Une erreur inattendue est survenue.");
            }
        },
    });

    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-md bg-white/90 border border-gray-200 shadow-xl rounded-2xl p-8 backdrop-blur-sm">
                <p className="text-3xl font-extrabold text-gray-800 text-center mb-4">
                    Complétez votre profil
                </p>
                <p className="text-center text-gray-600 mb-8">
                    Merci de remplir les informations ci-dessous pour finaliser la création de votre compte.
                </p>

                <form className="flex flex-col gap-6" onSubmit={form.handleSubmit}>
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

                    {/* Bouton */}
                    <div className="mt-4 w-full">
                        <Button
                            type="submit"
                            className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                            disabled={form.isSubmitting}
                        >
                            {form.isSubmitting ? "Création en cours..." : "Créer mon profil"}
                        </Button>
                    </div>

                    <div className="mt-2 w-full flex justify-center">
                        <NavLink
                            to="/"
                            className="flex items-center gap-1 text-pink-600 font-semibold hover:text-pink-700 transition-colors"
                        >
                            <LogIn className="w-5 h-5" />
                            Retour à la page d'accueil
                        </NavLink>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default SetUpProfil;
