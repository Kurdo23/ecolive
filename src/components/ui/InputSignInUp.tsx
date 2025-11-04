export default function InputSignInUp({typeInput, placeholderInput} : {typeInput:string, placeholderInput:string}){

    return(
    <>
        <div className="flex flex-col justify-center">
            <input className="w-xs rounded-xs bg-gray-200 text-black p-3 m-2 border-none focus:outline-none" type={typeInput} placeholder={placeholderInput}/>
        </div>
    </>
    )
}


