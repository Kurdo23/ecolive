import { useState, useCallback } from 'react';
import type { FormValues, FormErrors, FormFieldValidation } from '@/types/form.types';

interface UseFormStateOptions {
    initialValues: FormValues;
    validationRules?: FormFieldValidation;
    onSubmit: (values: FormValues) => Promise<void>;
}

export function useFormState({ initialValues, validationRules, onSubmit }: UseFormStateOptions) {
    const [values, setValues] = useState<FormValues>(initialValues);
    const [errors, setErrors] = useState<FormErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    /**
     * Met à jour la valeur d'un champ
     */
    const setValue = useCallback((field: string, value: any) => {
        setValues(prev => ({ ...prev, [field]: value }));
        // Nettoyer l'erreur du champ quand on le modifie
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    }, [errors]);

    /**
     * Met à jour plusieurs valeurs à la fois
     */
    const setMultipleValues = useCallback((newValues: Partial<FormValues>) => {
        setValues(prev => ({ ...prev, ...newValues }));
    }, []);

    /**
     * Valide un champ spécifique
     */
    const validateField = useCallback((field: string): string | undefined => {
        if (!validationRules || !validationRules[field]) {
            return undefined;
        }

        const rules = validationRules[field];
        for (const rule of rules) {
            const error = rule(values[field], values);
            if (error) {
                return error;
            }
        }
        return undefined;
    }, [values, validationRules]);

    /**
     * Valide tous les champs du formulaire
     */
    const validateForm = useCallback((): boolean => {
        if (!validationRules) {
            return true;
        }

        const newErrors: FormErrors = {};
        let isValid = true;

        for (const field in validationRules) {
            const error = validateField(field);
            if (error) {
                newErrors[field] = error;
                isValid = false;
            }
        }

        setErrors(newErrors);
        return isValid;
    }, [validationRules, validateField]);

    /**
     * Gère la soumission du formulaire
     */
    const handleSubmit = useCallback(async (e?: React.FormEvent) => {
        if (e) {
            e.preventDefault();
        }

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit(values);
        } catch (error) {
            console.error('Form submission error:', error);
        } finally {
            setIsSubmitting(false);
        }
    }, [validateForm, onSubmit, values]);

    /**
     * Réinitialise le formulaire
     */
    const reset = useCallback((newValues?: FormValues) => {
        setValues(newValues || initialValues);
        setErrors({});
        setIsSubmitting(false);
    }, [initialValues]);

    return {
        values,
        errors,
        isSubmitting,
        setValue,
        setMultipleValues,
        validateField,
        validateForm,
        handleSubmit,
        reset,
    };
}
