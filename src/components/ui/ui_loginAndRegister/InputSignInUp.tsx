type InputSignInUpProps = {
    typeInput: string;
    placeholderInput: string;
    name: string;
    id: string;
    value: string;
    readOnly?: boolean;
    label?: string;
    error?: string;
    required?: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function InputSignInUp({
    typeInput,
    placeholderInput,
    name,
    id,
    value,
    onChange,
    readOnly,
    label,
    error,
    required = false
}: InputSignInUpProps){
    return(
        <div className="flex flex-col w-full">
            {label && (
                <label htmlFor={id} className="text-gray-700 font-medium mb-2">
                    {label}
                    {required && <span className="text-blue-600 ml-1">*</span>}
                </label>
            )}
            <input
                name={name}
                id={id}
                className={`w-full rounded-lg bg-gray-100 text-black p-3 border-2 transition-colors ${
                    error
                        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200'
                        : 'border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                } focus:outline-none ${readOnly ? 'bg-gray-200 cursor-not-allowed' : ''}`}
                type={typeInput}
                placeholder={placeholderInput}
                value={value}
                onChange={onChange}
                readOnly={readOnly}
                required={required}
            />
            {error && (
                <span className="text-red-500 text-sm mt-1">{error}</span>
            )}
        </div>
    )
}
