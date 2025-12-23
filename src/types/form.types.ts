/**
 * Types pour les formulaires uniformisés
 */

export type FieldType = 'text' | 'email' | 'password' | 'number' | 'date' | 'textarea' | 'select' | 'file';

export interface SelectOption {
    value: string;
    label: string;
}

export interface FormFieldConfig {
    name: string;
    label: string;
    type: FieldType;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    /** Pour les textarea */
    rows?: number;
    /** Pour les select */
    options?: SelectOption[];
    /** Pour les file inputs */
    accept?: string;
    /** Pour les number inputs */
    min?: number;
    max?: number;
    step?: number;
}

export interface FormValues {
    [key: string]: string | number | File | null | undefined;
}

export interface FormErrors {
    [key: string]: string;
}

export type ValidationRule = (value: any, allValues: FormValues) => string | undefined;

export interface FormFieldValidation {
    [fieldName: string]: ValidationRule[];
}
