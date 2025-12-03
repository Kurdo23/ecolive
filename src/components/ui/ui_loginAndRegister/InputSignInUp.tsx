type InputSignInUpProps = { typeInput: string; placeholderInput: string; name: string; id: string; value: string; readOnly?: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function InputSignInUp({ typeInput, placeholderInput, name, id, value, onChange, readOnly }: InputSignInUpProps){
    return(
        <div className="flex flex-col justify-center">
            <input
                name={name}
                id={id}
                className="w-xs rounded-xs bg-gray-200 text-black p-3 m-2 border-none focus:outline-none"
                type={typeInput}
                placeholder={placeholderInput}
                value={value}
                onChange={onChange}
                readOnly={readOnly}
            />
        </div>
    )
}
