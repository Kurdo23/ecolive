import React, { useEffect, useLayoutEffect, useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button.tsx";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useAuthStore } from "@/store/useAuthContextStore";

export default function HomePageParallax() {
    const [scrollY, setScrollY] = useState(0);
    const [, setMounted] = useState(false);
    const session = useAuthStore((state) => state.session);

    // Awareness interactive slider (t CO2/an)
    const [slider, setSlider] = useState(9);
    const sliderToLabel = (v: number) => {
        if (v <= 2.2) return "🎯 Cible climatique 2050 (Accord de Paris)";
        if (v <= 4) return "♻️ Mode de vie sobre (transports doux, alimentation végétale)";
        if (v <= 6) return "🌱 Efforts réguliers visibles";
        if (v <= 8) return "📉 En transition, réduction en cours";
        return "📊 Empreinte moyenne actuelle (Europe)";
    };

    // Section anchors
    const awarenessRef = useRef<HTMLDivElement | null>(null);
    const comprendreRef = useRef<HTMLDivElement | null>(null);
    const agirRef = useRef<HTMLDivElement | null>(null);
    const motiverRef = useRef<HTMLDivElement | null>(null);

    // Parallax speeds
    const layer1Speed = 0.2; // back
    const layer2Speed = 0.4; // forest
    const layer3Speed = 0.6; // hills
    const layer4Speed = 0.8; // foreground

    // Scroll listener (single)
    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        document.body.classList.add("home-gradient");
        return () => {
            document.body.classList.remove("home-gradient");
        };
    }, []);

    useLayoutEffect(() => setMounted(true), []);

    // Smooth, safe scroll to anchors
    const safeScrollIntoView = (el: HTMLElement | null | undefined, attempt = 0) => {
        if (el) {
            try {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
                return;
            } catch { /* empty */ }
        }
        if (attempt < 5) requestAnimationFrame(() => safeScrollIntoView(el ?? null, attempt + 1));
    };
    const scrollTo = (ref: React.RefObject<HTMLDivElement | null>) => (ev?: React.MouseEvent) => {
        ev?.preventDefault();
        const el = ref.current;
        if (!el) return requestAnimationFrame(() => safeScrollIntoView(ref.current));
        safeScrollIntoView(el);
    };

    useMemo(
        () => [
            { amount: "1 kg CO₂", eq: "≈ 5 km en voiture" },
            { amount: "10 kg CO₂", eq: "≈ 1,5 h de chauffage gaz (maison)" },
            { amount: "100 kg CO₂", eq: "≈ 500 km en voiture" },
            { amount: "1 t CO₂", eq: "≈ un AR Paris–New York" },
        ],
        []
    );

    const ACTIONS = useMemo(
        () => [
            {
                key: "transport",
                label: "Transport",
                color: "bg-purple-600",
                tips: [
                    { level: "Facile", text: "Marcher / vélo pour < 2 km, 1–2 trajets/sem." },
                    { level: "Moyen", text: "Covoiturage hebdo ou transports en commun 2x/sem." },
                    { level: "Difficile", text: "Remplacer 1 vol/an par le train ou réduire l'usage auto >50%" },
                ],
            },
            {
                key: "alimentation",
                label: "Alimentation",
                color: "bg-emerald-600",
                tips: [
                    { level: "Facile", text: "2 repas végé/semaine, éviter le gaspillage" },
                    { level: "Moyen", text: "Remplacer la viande rouge par volaille/poisson 3x/sem." },
                    { level: "Difficile", text: "Régime majoritairement végétal (>80%)" },
                ],
            },
            {
                key: "logement",
                label: "Logement",
                color: "bg-blue-600",
                tips: [
                    { level: "Facile", text: "Baisser le chauffage de 1°C, éteindre en veille" },
                    { level: "Moyen", text: "Programmer thermostats, isoler fenêtres (boudins/joints)" },
                    { level: "Difficile", text: "Isolation + pompe à chaleur / changement de chaudière" },
                ],
            },
        ],
        []
    );

    return (

        <div className="relative min-h-screen overflow-x-hidden">
            <div
                className="absolute bottom-0 left-0 w-full h-40 pointer-events-none"
                style={{
                    background: "linear-gradient(to bottom, transparent 0%, #d7f7d7 100%)"
                }}
            />
            <div className="absolute bottom-0 w-full h-40 bg-gradient-to-b from-transparent to-[#d7f7d7] pointer-events-none" />

            {/* === Parallax layers: non-interactive, low z, promoted to compositor === */}
            <div
                className="fixed inset-0 w-full h-screen pointer-events-none will-change-[transform]"
                style={{ transform: `translateY(${scrollY * layer1Speed}px)`, zIndex: 1 }}
                aria-hidden
            >
                <div className="absolute inset-0 bg-gradient-to-b from-purple-400 via-pink-300 to-blue-300">
                    <div className="absolute bottom-0 w-full h-96">
                        <div
                            className="absolute bottom-0 left-0 w-0 h-0"
                            style={{
                                borderLeft: "400px solid transparent",
                                borderRight: "400px solid transparent",
                                borderBottom: "350px solid rgba(148,163,184,0.6)",
                                transform: "translateX(-100px)",
                            }}
                        />
                        <div
                            className="absolute bottom-0 right-0 w-0 h-0"
                            style={{
                                borderLeft: "500px solid transparent",
                                borderRight: "500px solid transparent",
                                borderBottom: "450px solid rgba(148,163,184,0.5)",
                                transform: "translateX(200px)",
                            }}
                        />
                        <div
                            className="absolute bottom-0 left-1/3 w-0 h-0"
                            style={{
                                borderLeft: "350px solid transparent",
                                borderRight: "350px solid transparent",
                                borderBottom: "400px solid rgba(148,163,184,0.7)",
                            }}
                        />
                    </div>
                </div>
            </div>

            <div
                className="fixed inset-0 w-full h-screen pointer-events-none will-change-[transform]"
                style={{ transform: `translateY(${scrollY * layer2Speed}px)`, zIndex: 2 }}
                aria-hidden
            >
                <div className="absolute bottom-0 w-full h-96">
                    <div className="absolute bottom-0 w-full h-64 bg-gradient-to-t from-green-800 to-transparent opacity-80">
                        {Array.from({ length: 15 }).map((_, i) => (
                            <div
                                key={i} // stable numeric key, not e.amount
                                className="absolute bottom-0"
                                style={{
                                    left: `${i * 7}%`,
                                    width: 80,
                                    height: 150 + ((i * 37) % 100),
                                    background: "linear-gradient(to top, #166534, #14532d)",
                                    clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
                                    opacity: 0.7 + (((i * 17) % 30) / 100),
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div
                className="fixed inset-0 w-full h-screen pointer-events-none will-change-[transform]"
                style={{ transform: `translateY(${scrollY * layer3Speed}px)`, zIndex: 3 }}
                aria-hidden
            >
                <div className="absolute bottom-0 w-full">
                    <svg
                        className="w-full h-[26rem] md:h-[28rem] overflow-visible"
                        preserveAspectRatio="none"
                        viewBox="0 0 1440 320"               // ← 1) viewBox corrigé (sans parenthèses)
                    >
                        <path
                            fill="rgba(34, 197, 94, 0.6)"
                            d="M0,192L48,176C96,160,192,128,288,128C384,128,480,160,576,186.7C672,213,768,235,864,213.3C960,192,1056,128,1152,106.7C1248,85,1344,107,1392,117.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                        />
                    </svg>
                </div>
            </div>

            <div
                className="fixed inset-0 w-full h-screen pointer-events-none will-change-[transform]"
                style={{ transform: `translateY(${scrollY * layer4Speed}px)`, zIndex: 4 }}
                aria-hidden
            >
                <div className="absolute bottom-0 w-full">
                    <svg className="w-full h-64" preserveAspectRatio="none" viewBox="0 0 1440 320">
                        <path
                            fill="rgba(5, 150, 105, 0.8)"
                            d="M0,224L60,240C120,256,240,288,360,277.3C480,267,600,213,720,202.7C840,192,960,224,1080,240C1200,256,1320,256,1380,256L1440,256L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
                        />
                    </svg>
                </div>
            </div>

            {/* === Foreground content (isolated stacking context) === */}
            <div className="relative z-10 isolate">
                {/* Awareness */}
                <section id="awareness" ref={awarenessRef} className="min-h-[85vh] flex items-center justify-center px-6">
                    <div className="text-center text-white drop-shadow-xl max-w-5xl mx-auto">
                        <h2 className="flex items-center justify-center gap-3 text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
                            Votre impact, en équivalents concrets
                            <motion.div
                                className="w-10 h-10"
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                            >
                                <img
                                    src="https://upload.wikimedia.org/wikipedia/commons/9/97/The_Earth_seen_from_Apollo_17.jpg"
                                    alt="Terre"
                                    className="w-10 h-10 rounded-full shadow-md"
                                />
                            </motion.div>
                        </h2>

                        {/* Option 4: Storytelling */}
                        <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.6 }}
                            transition={{ duration: 0.6 }}
                            className="text-lg md:text-xl opacity-95 mb-8"
                        >
                            Aujourd'hui, l'empreinte moyenne est d'environ <strong>9&nbsp;t CO₂/an</strong> par personne en Europe. Pour respecter l'Accord de Paris, la cible est <strong>≈ 2&nbsp;t CO₂/an</strong>.
                        </motion.p>

                        {/* Barres de comparaison (situation actuelle vs objectif) */}
                        <div className="mx-auto w-full max-w-3xl text-left bg-white/20 rounded-2xl p-6 border border-white/30 shadow-xl">
                            <div className="flex items-center justify-between text-sm font-medium mb-2">
                                <span className="flex items-center gap-2">
                                    📊 Situation actuelle (moyenne Europe)
                                </span>
                                <span className="text-lg font-bold">9 t CO₂/an</span>
                            </div>
                            <div className="relative h-5 bg-white/20 rounded-full overflow-hidden mt-2 shadow-inner">
                                <motion.div
                                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-500 to-orange-500 shadow-lg"
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: 1.2, ease: "easeOut" }}
                                    style={{ transformOrigin: "left", width: "100%" }}
                                />
                            </div>

                            <div className="flex items-center justify-between text-sm font-medium mb-2 mt-6">
                                <span className="flex items-center gap-2">
                                    🎯 Cible 2050 (compatible climat)
                                </span>
                                <span className="text-lg font-bold">2 t CO₂/an</span>
                            </div>
                            <div className="relative h-5 bg-white/20 rounded-full overflow-hidden mt-2 shadow-inner">
                                <motion.div
                                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-400 to-green-500 shadow-lg"
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 0.22 }}
                                    transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
                                    style={{ transformOrigin: "left", width: "100%" }}
                                />
                            </div>

                            <p className="text-xs mt-4 opacity-80 text-center">
                                💡 Il faut réduire de <strong>~78%</strong> pour atteindre l'objectif climatique
                            </p>
                        </div>

                        {/* Simulateur interactif de scénario personnel */}
                        <div className="mt-10 text-left mx-auto max-w-3xl bg-white/20 rounded-2xl p-6 border border-white/30 shadow-xl">
                            <label htmlFor="footprint" className="block text-base font-semibold mb-3 flex items-center gap-2">
                                🧮 Simulez votre profil d'empreinte carbone
                            </label>
                            <input
                                id="footprint"
                                type="range"
                                min={1}
                                max={12}
                                step={0.1}
                                value={slider}
                                onChange={(e) => setSlider(parseFloat(e.target.value))}
                                className="w-full h-3 accent-emerald-400 cursor-pointer"
                            />
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm font-medium opacity-90">Votre estimation</span>
                                <span className="text-2xl font-bold bg-white/20 px-4 py-1 rounded-full">
                                    {slider.toFixed(1)} t CO₂/an
                                </span>
                            </div>
                            <div className="mt-3 text-sm font-medium p-3 bg-white/15 rounded-lg border border-white/20 min-h-[52px] flex items-center">
                                {sliderToLabel(slider)}
                            </div>
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                                <div className="bg-white/15 rounded-xl p-3 border border-white/10">
                                    <div className="font-semibold mb-1">Transport</div>
                                    <div>{slider <= 6 ? "Train/TC priorisés" : "Auto régulière"}</div>
                                </div>
                                <div className="bg-white/15 rounded-xl p-3 border border-white/10">
                                    <div className="font-semibold mb-1">Alimentation</div>
                                    <div>{slider <= 4 ? "Végétal majoritaire" : "Mix courant"}</div>
                                </div>
                                <div className="bg-white/15 rounded-xl p-3 border border-white/10">
                                    <div className="font-semibold mb-1">Logement</div>
                                    <div>{slider <= 5 ? "Isolation/thermostats" : "Chauffage élevé"}</div>
                                </div>
                            </div>
                        </div>

                        {/* Flèche animée pour indiquer le scroll */}
                        <div
                            className="mt-16 flex justify-center cursor-pointer"
                            onClick={() => {
                                window.scrollBy({ top: window.innerHeight * 0.8, behavior: "smooth" });
                            }}
                        >
                            <div className="flex flex-col items-center gap-2 animate-bounce">
                                <span className="text-xl text-white font-medium drop-shadow-lg">
                                    Découvrez plus
                                </span>
                                <div className="p-2 rounded-full bg-white/30 border border-white/40 shadow-lg">
                                    <ChevronDown className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Cards → anchors */}
                <section className="py-14 px-4">
                    <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0 }}
                        >
                            <Card
                                role="button"
                                aria-label="Aller à Sensibilisation"
                                className="group p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-purple-300 hover:scale-105 bg-gradient-to-br from-purple-50 to-pink-50 h-full"
                                onClick={scrollTo(awarenessRef)}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform">
                                        💡
                                    </div>
                                    <h3 className="font-bold text-lg text-purple-900">Sensibilisation</h3>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    Découvrez les équivalents concrets de CO₂ dans votre quotidien.
                                </p>
                                <div className="mt-4 text-sm font-medium text-purple-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                    Découvrir →
                                </div>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0.1 }}
                        >
                            <Card
                                role="button"
                                aria-label="Aller à Comprendre"
                                className="group p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-blue-300 hover:scale-105 bg-gradient-to-br from-blue-50 to-cyan-50 h-full"
                                onClick={scrollTo(comprendreRef)}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform">
                                        📊
                                    </div>
                                    <h3 className="font-bold text-lg text-blue-900">Comprendre</h3>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    Estimez votre empreinte avec un questionnaire personnalisé.
                                </p>
                                <div className="mt-4 text-sm font-medium text-blue-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                    Commencer →
                                </div>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                        >
                            <Card
                                role="button"
                                aria-label="Aller à Agir"
                                className="group p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-green-300 hover:scale-105 bg-gradient-to-br from-green-50 to-emerald-50 h-full"
                                onClick={scrollTo(agirRef)}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform">
                                        🎯
                                    </div>
                                    <h3 className="font-bold text-lg text-green-900">Agir</h3>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    Actions concrètes classées par impact et niveau d'effort.
                                </p>
                                <div className="mt-4 text-sm font-medium text-green-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                    Explorer →
                                </div>
                            </Card>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: 0.3 }}
                        >
                            <Card
                                role="button"
                                aria-label="Aller à Se motiver"
                                className="group p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-amber-300 hover:scale-105 bg-gradient-to-br from-amber-50 to-yellow-50 h-full"
                                onClick={scrollTo(motiverRef)}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform">
                                        🏆
                                    </div>
                                    <h3 className="font-bold text-lg text-amber-900">Se motiver</h3>
                                </div>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    Défis, badges et classement pour rester engagé.
                                </p>
                                <div className="mt-4 text-sm font-medium text-amber-600 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                                    Participer →
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                </section>

                {/* Sections */}
                <section id="comprendre" ref={comprendreRef} tabIndex={-1} className="min-h-screen bg-white/90 backdrop-blur-sm flex items-center justify-center px-4">
                    <div className="max-w-4xl text-center">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gray-800">Comprendre</h2>
                        <p className="text-lg text-gray-600 leading-relaxed">
                            Démarrez par un questionnaire pour obtenir une estimation de votre empreinte et un décryptage par postes d’émissions.
                        </p>
                        <div className="mt-8">
                            <Button asChild size="lg">
                                <Link to="/questionnaire">Commencer le questionnaire</Link>
                            </Button>
                        </div>
                    </div>
                </section>

                <section id="agir" ref={agirRef} tabIndex={-1} className="min-h-screen bg-gradient-to-b from-purple-100 to-pink-100 flex items-center justify-center px-4">
                    <div className="max-w-4xl w-full">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-center text-purple-800">Agir</h2>
                        <p className="text-lg text-gray-700 leading-relaxed mb-8 text-center">
                            Explorez des actions concrètes classées par impact et effort. Choisissez votre niveau de contrainte et avancez pas-à-pas.
                        </p>

                        {/* Simple accordions (native <details>) for cross-browser stability */}
                        <div className="space-y-4">
                            {ACTIONS.map((a) => (
                                <details key={a.key} className="group border border-purple-300/60 bg-white/80 rounded-xl open:shadow">
                                    <summary className="cursor-pointer list-none flex items-center justify-between p-4 hover:bg-purple-50/50 transition-colors rounded-xl">
                                        <span className="font-semibold text-purple-800">{a.label}</span>
                                        <span className="text-sm text-purple-600 group-open:rotate-180 transition">▾</span>
                                    </summary>
                                    <ul className="mt-2 px-4 pb-4 grid gap-3">
                                        {a.tips.map((t, i) => (
                                            <li key={`${a.key}-${t.level}-${i}`} className="p-3 rounded-lg border bg-white/90">
                                                <div className="font-semibold">{t.level}</div>
                                                <div className="text-sm text-gray-600">{t.text}</div>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                <section id="motiver" ref={motiverRef} tabIndex={-1} className="min-h-screen bg-gradient-to-b from-green-100 to-blue-200 flex items-center justify-center px-4">
                    <div className="max-w-4xl text-center">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-green-800">Se motiver</h2>
                        <p className="text-lg text-gray-700 leading-relaxed">
                            Relevez des défis, gagnez des badges et mesurez-vous au classement pour rester engagé.
                        </p>
                        <div className="mt-8">
                            <Button asChild size="lg">
                                <Link to="/ranking">Voir le classement</Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Fade-out cover to mask tail of parallax before footer (prevents base slice showing) */}
                <div className="sticky top-0 h-40 bg-gray-900 z-[6] pointer-events-none" />

                {/* Footer */}
                <footer className="relative bg-gradient-to-b from-gray-900 via-[#112A46] to-[#0a1929] text-white py-20 px-4 z-10">
                    <div className="max-w-4xl mx-auto text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h3 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
                                Prêt à réduire votre empreinte carbone ?
                            </h3>
                            <p className="text-base md:text-lg text-gray-300 leading-relaxed mb-8 max-w-2xl mx-auto">
                                Rejoignez notre communauté et commencez votre transition écologique dès maintenant.
                                Suivez vos progrès, relevez des défis et partagez vos réussites !
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                                {session ? (
                                    <>
                                        <Button asChild size="lg" className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-xl hover:shadow-2xl transition-all text-base px-8 py-6">
                                            <Link to="/dashboard">
                                                📊 Mon tableau de bord
                                            </Link>
                                        </Button>

                                        <Button asChild size="lg" variant="outline" className="border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all text-base px-8 py-6">
                                            <Link to="/groups">
                                                👥 Rejoindre une communauté
                                            </Link>
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button asChild size="lg" className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-xl hover:shadow-2xl transition-all text-base px-8 py-6">
                                            <Link to="/signup">
                                                🚀 Commencer maintenant
                                            </Link>
                                        </Button>

                                        <Button asChild size="lg" variant="outline" className="border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all text-base px-8 py-6">
                                            <Link to="/ranking">
                                                🏆 Voir le classement
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>

                            <div className="mt-12 pt-8 border-t border-white/10">
                                <p className="text-sm text-gray-400">
                                    EcoLive - Ensemble pour un avenir durable 🌱
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </footer>
            </div>
        </div>
    );
}