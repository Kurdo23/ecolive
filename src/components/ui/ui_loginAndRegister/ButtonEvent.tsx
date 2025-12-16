type ButtonEventProps = {
    textButton: string;
    onClickEvent?: () => void;
    typeButton?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "outline";
    fullWidth?: boolean;
    disabled?: boolean;
};

export default function ButtonEvent({
    textButton,
    onClickEvent,
    typeButton = "button",
    variant = "primary",
    fullWidth = false,
    disabled = false
}: ButtonEventProps) {
    const baseClasses = "p-3 font-semibold text-lg rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";

    const variantClasses = {
        primary: "bg-[#112A46] text-white hover:bg-blue-700 border-2 border-[#112A46] hover:border-blue-700",
        secondary: "bg-gray-500 text-white hover:bg-gray-600 border-2 border-gray-500 hover:border-gray-600",
        outline: "bg-transparent text-[#112A46] border-2 border-[#112A46] hover:bg-blue-50"
    };

    const widthClass = fullWidth ? "w-full" : "w-auto min-w-[200px]";

    return (
        <button
            className={`${baseClasses} ${variantClasses[variant]} ${widthClass}`}
            onClick={onClickEvent}
            type={typeButton}
            disabled={disabled}
        >
            {textButton}
        </button>
    );
}
