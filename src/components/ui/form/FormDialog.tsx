import { ReactNode } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormField } from "./FormField";
import type { FormFieldConfig, FormValues, FormErrors } from "@/types/form.types";

interface FormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    fields: FormFieldConfig[];
    values: FormValues;
    errors: FormErrors;
    isSubmitting: boolean;
    onFieldChange: (field: string, value: any) => void;
    onSubmit: () => void;
    onCancel?: () => void;
    submitLabel?: string;
    cancelLabel?: string;
    children?: ReactNode;
    /** Contenu personnalisé à afficher avant les champs du formulaire */
    beforeFields?: ReactNode;
    /** Contenu personnalisé à afficher après les champs du formulaire */
    afterFields?: ReactNode;
    /** Prévisualisations de fichiers (pour les images par exemple) */
    filePreviews?: { [fieldName: string]: string | null };
    /** Callback pour gérer les prévisualisations de fichiers */
    onFilePreview?: (fieldName: string, preview: string | null) => void;
}

export function FormDialog({
    open,
    onOpenChange,
    title,
    description,
    fields,
    values,
    errors,
    isSubmitting,
    onFieldChange,
    onSubmit,
    onCancel,
    submitLabel = "Enregistrer",
    cancelLabel = "Annuler",
    children,
    beforeFields,
    afterFields,
    filePreviews = {},
    onFilePreview,
}: FormDialogProps) {

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        }
        onOpenChange(false);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader className="pb-4 border-b border-slate-200">
                    <DialogTitle className="text-2xl font-bold text-slate-900">
                        {title}
                    </DialogTitle>
                    {description && (
                        <DialogDescription className="text-slate-500">
                            {description}
                        </DialogDescription>
                    )}
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-5 py-4">
                    {beforeFields}

                    {fields.map((field) => (
                        <FormField
                            key={field.name}
                            config={field}
                            value={values[field.name]}
                            error={errors[field.name]}
                            onChange={(value) => onFieldChange(field.name, value)}
                            onFilePreview={
                                onFilePreview
                                    ? (preview) => onFilePreview(field.name, preview)
                                    : undefined
                            }
                        />
                    ))}

                    {/* Affichage des prévisualisations d'images */}
                    {Object.entries(filePreviews).map(([fieldName, preview]) => {
                        if (!preview) return null;
                        return (
                            <div key={`preview-${fieldName}`} className="flex items-center gap-4">
                                <img
                                    src={preview}
                                    alt="Prévisualisation"
                                    className="h-16 w-16 rounded-xl object-cover border shadow-sm"
                                />
                            </div>
                        );
                    })}

                    {afterFields}

                    {children}

                    <DialogFooter className="pt-4 border-t border-slate-200">
                        <Button
                            type="button"
                            variant="outline"
                            className="bg-white border-slate-300"
                            onClick={handleCancel}
                            disabled={isSubmitting}
                        >
                            {cancelLabel}
                        </Button>
                        <Button
                            type="submit"
                            className="bg-emerald-600 hover:bg-emerald-700 shadow-md"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "En cours..." : submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
