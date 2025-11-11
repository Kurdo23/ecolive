export default function ButtonEvent({textButton, onClickEvent}:{textButton:string, onClickEvent: () => void}){
    return(
        <button className="bg-pink-500 text-white w-60 p-3 border-2 rounded-xs mt-6 font-semibold text-xl
        hover:bg-pink-700 hover:border-white transition delay-80" onClick={onClickEvent}> {textButton} </button>
    )
}


