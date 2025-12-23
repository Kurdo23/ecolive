import type { ValidationRule, FormValues } from '@/types/form.types';

/**
 * Règles de validation réutilisables pour les formulaires
 */

export const required = (message = "Ce champ est requis"): ValidationRule => {
    return (value: any) => {
        if (value === null || value === undefined || value === '' || (typeof value === 'string' && !value.trim())) {
            return message;
        }
        return undefined;
    };
};

export const minLength = (min: number, message?: string): ValidationRule => {
    return (value: any) => {
        if (typeof value === 'string' && value.length < min) {
            return message || `Ce champ doit contenir au moins ${min} caractères`;
        }
        return undefined;
    };
};

export const maxLength = (max: number, message?: string): ValidationRule => {
    return (value: any) => {
        if (typeof value === 'string' && value.length > max) {
            return message || `Ce champ ne peut pas dépasser ${max} caractères`;
        }
        return undefined;
    };
};

export const email = (message = "Email invalide"): ValidationRule => {
    return (value: any) => {
        if (typeof value === 'string' && value.length > 0) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                return message;
            }
        }
        return undefined;
    };
};

export const password = (message = "Le mot de passe doit contenir au moins 6 caractères, une majuscule, une minuscule et un chiffre"): ValidationRule => {
    return (value: any) => {
        if (typeof value === 'string' && value.length > 0) {
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{6,}$/;
            if (!passwordRegex.test(value)) {
                return message;
            }
        }
        return undefined;
    };
};

export const minValue = (min: number, message?: string): ValidationRule => {
    return (value: any) => {
        const numValue = Number(value);
        if (!isNaN(numValue) && numValue < min) {
            return message || `La valeur doit être supérieure ou égale à ${min}`;
        }
        return undefined;
    };
};

export const maxValue = (max: number, message?: string): ValidationRule => {
    return (value: any) => {
        const numValue = Number(value);
        if (!isNaN(numValue) && numValue > max) {
            return message || `La valeur doit être inférieure ou égale à ${max}`;
        }
        return undefined;
    };
};

export const dateAfter = (fieldName: string, message?: string): ValidationRule => {
    return (value: any, allValues: FormValues) => {
        const date1 = new Date(allValues[fieldName] as string);
        const date2 = new Date(value as string);

        if (!isNaN(date1.getTime()) && !isNaN(date2.getTime()) && date2 <= date1) {
            return message || `La date doit être postérieure à la date de début`;
        }
        return undefined;
    };
};

export const fileType = (types: string[], message?: string): ValidationRule => {
    return (value: any) => {
        if (value instanceof File) {
            const fileType = value.type;
            const isValid = types.some(type => {
                if (type.includes('*')) {
                    const baseType = type.split('/')[0];
                    return fileType.startsWith(baseType);
                }
                return fileType === type;
            });

            if (!isValid) {
                return message || `Type de fichier invalide. Types acceptés: ${types.join(', ')}`;
            }
        }
        return undefined;
    };
};

export const fileSize = (maxSizeInMB: number, message?: string): ValidationRule => {
    return (value: any) => {
        if (value instanceof File) {
            const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
            if (value.size > maxSizeInBytes) {
                return message || `Le fichier ne peut pas dépasser ${maxSizeInMB}MB`;
            }
        }
        return undefined;
    };
};

export const matchField = (fieldName: string, fieldLabel: string, message?: string): ValidationRule => {
    return (value: any, allValues: FormValues) => {
        if (value !== allValues[fieldName]) {
            return message || `Les champs ne correspondent pas`;
        }
        return undefined;
    };
};

export const url = (message = "URL invalide"): ValidationRule => {
    return (value: any) => {
        if (typeof value === 'string' && value.length > 0) {
            try {
                new URL(value);
            } catch {
                return message;
            }
        }
        return undefined;
    };
};

export const numeric = (message = "Veuillez entrer un nombre valide"): ValidationRule => {
    return (value: any) => {
        if (value !== '' && value !== null && value !== undefined) {
            const numValue = Number(value);
            if (isNaN(numValue)) {
                return message;
            }
        }
        return undefined;
    };
};
