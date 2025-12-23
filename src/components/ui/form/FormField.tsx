import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { FormFieldConfig, SelectOption } from "@/types/form.types";

interface FormFieldProps {
    config: FormFieldConfig;
    value: string | number | File | null | undefined;
    error?: string;
    onChange: (value: string | number | File | null) => void;
    onFilePreview?: (preview: string | null) => void;
}

export function FormField({ config, value, error, onChange, onFilePreview }: FormFieldProps) {
    const { name, label, type, placeholder, required, disabled, rows, options, accept, min, max, step } = config;

    const commonInputProps = {
        id: name,
        name,
        placeholder,
        required,
        disabled,
        className: "bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500",
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validation du type de fichier
        if (accept && !file.type.match(accept.replace('*', '.*'))) {
            onChange(null);
            return;
        }

        onChange(file);

        // Créer la prévisualisation si c'est une image
        if (file.type.startsWith("image/") && onFilePreview) {
            const reader = new FileReader();
            reader.onloadend = () => {
                onFilePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const renderField = () => {
        switch (type) {
            case 'textarea':
                return (
                    <Textarea
                        {...commonInputProps}
                        value={value as string || ''}
                        onChange={(e) => onChange(e.target.value)}
                        rows={rows || 3}
                    />
                );

            case 'select':
                return (
                    <Select
                        value={value as string || ''}
                        onValueChange={onChange}
                        disabled={disabled}
                    >
                        <SelectTrigger className="bg-slate-50 border-slate-300 focus:border-emerald-500 focus:ring-emerald-500">
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {options?.map((option: SelectOption) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                );

            case 'file':
                return (
                    <div className="space-y-2">
                        <input
                            id={`file-${name}`}
                            type="file"
                            accept={accept}
                            className="hidden"
                            onChange={handleFileChange}
                            disabled={disabled}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            className="bg-white"
                            onClick={() => document.getElementById(`file-${name}`)?.click()}
                            disabled={disabled}
                        >
                            {value ? "Changer le fichier" : "Choisir un fichier"}
                        </Button>
                        {value && value instanceof File && (
                            <p className="text-sm text-slate-600">{value.name}</p>
                        )}
                    </div>
                );

            case 'number':
                return (
                    <Input
                        {...commonInputProps}
                        type="number"
                        value={value as number || ''}
                        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
                        min={min}
                        max={max}
                        step={step}
                    />
                );

            case 'date':
                return (
                    <Input
                        {...commonInputProps}
                        type="date"
                        value={value as string || ''}
                        onChange={(e) => onChange(e.target.value)}
                    />
                );

            default:
                return (
                    <Input
                        {...commonInputProps}
                        type={type}
                        value={value as string || ''}
                        onChange={(e) => onChange(e.target.value)}
                    />
                );
        }
    };

    return (
        <div className="space-y-2">
            <Label htmlFor={name} className="text-slate-700 font-medium">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            {renderField()}
            {error && (
                <p className="text-sm text-red-600">{error}</p>
            )}
        </div>
    );
}
