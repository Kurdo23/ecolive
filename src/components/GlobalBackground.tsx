export default function GlobalBackground() {
    return (
        <div className="fixed inset-0 -z-50 overflow-hidden">
            {/* Base gradient vert pastel */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50"></div>

            {/* Mesh gradient overlay */}
            <div className="absolute inset-0 opacity-40">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-green-200/30 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-tl from-emerald-200/30 via-transparent to-transparent"></div>
            </div>

            {/* Large animated gradient orbs - vert */}
            <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-emerald-300 to-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-20 -right-40 w-96 h-96 bg-gradient-to-br from-green-300 to-lime-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-40 left-40 w-96 h-96 bg-gradient-to-br from-teal-300 to-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

            {/* Medium floating orbs */}
            <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-emerald-100/40 rounded-full filter blur-2xl animate-float"></div>
            <div className="absolute bottom-1/3 left-1/3 w-80 h-80 bg-green-100/40 rounded-full filter blur-2xl animate-float animation-delay-3000"></div>

            {/* Geometric decorative shapes */}
            <div className="absolute top-1/4 left-1/4 w-72 h-72 border-2 border-emerald-200/40 rounded-full"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 border-2 border-green-200/40 rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[32rem] h-[32rem] border border-teal-200/30 rounded-full"></div>

            {/* Floating eco icons - plus subtils */}
            <div className="absolute top-24 right-24 opacity-[0.08]">
                <svg className="w-32 h-32 text-green-700 animate-float" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                </svg>
            </div>

            <div className="absolute bottom-40 left-40 opacity-[0.08]">
                <svg className="w-28 h-28 text-emerald-700 animate-float animation-delay-2000" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16v-2a2 2 0 00-2-2 2 2 0 01-2-2 2 2 0 00-1.668-1.973z" clipRule="evenodd" />
                </svg>
            </div>

            <div className="absolute top-1/2 right-1/3 opacity-[0.08]">
                <svg className="w-24 h-24 text-teal-700 animate-float animation-delay-4000" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
            </div>

            <div className="absolute top-2/3 left-1/4 opacity-[0.08]">
                <svg className="w-20 h-20 text-green-700 animate-float animation-delay-1000" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
            </div>

            {/* Waves pattern pour effet nature */}
            <svg className="absolute bottom-0 left-0 w-full opacity-[0.05]" viewBox="0 0 1440 320">
                <path fill="rgb(16, 185, 129)" fillOpacity="0.3" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,112C672,96,768,96,864,112C960,128,1056,160,1152,160C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
            </svg>

            {/* Subtle grid pattern */}
            <div className="absolute inset-0 bg-grid-pattern opacity-[0.02]"></div>

            {/* Noise texture for depth */}
            <div className="absolute inset-0 opacity-[0.01] bg-noise-pattern"></div>
        </div>
    );
}
