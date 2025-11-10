import React, { useEffect, useLayoutEffect, useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";

/**
 * HomePageParallax (with Awareness "slide" + Action tips modals)
 * - Fixes null-ref scroll crash via safeScrollIntoView
 * - Adds an intro awareness slide (equivalent carbone)
 * - In "Agir", each chip opens a modal with 3 tips: facile / moyen / difficile
 */
export default function HomePageParallax() {
    const [scrollY, setScrollY] = useState(0);
    const [, setMounted] = useState(false);

    // Targets (frames) for the cards
    const awarenessRef = useRef<HTMLDivElement | null>(null);
    const comprendreRef = useRef<HTMLDivElement | null>(null);
    const agirRef = useRef<HTMLDivElement | null>(null);
    const motiverRef = useRef<HTMLDivElement | null>(null);

    // Parallax speeds
    const layer1Speed = 0.2; // mountains (back)
    const layer2Speed = 0.4; // forest
    const layer3Speed = 0.6; // hills
    const layer4Speed = 0.8; // foreground

    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useLayoutEffect(() => setMounted(true), []);

    // Hash navigation -> scroll to section on load or when hash changes

    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useLayoutEffect(() => setMounted(true), []);

    // Safe scroll helper with retries in case ref isn't ready yet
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

    // 1 seul useEffect scroll
    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

// 1 seul useLayoutEffect
    useLayoutEffect(() => setMounted(true), []);

// fige le tableau
    const equivalences = useMemo(() => ([
        { amount: "1 kg CO₂", eq: "≈ 5 km en voiture" },
        { amount: "10 kg CO₂", eq: "≈ 1,5 h de chauffage gaz (maison)" },
        { amount: "100 kg CO₂", eq: "≈ 500 km en voiture" },
        { amount: "1 t CO₂", eq: "≈ un AR Paris–New York" },
    ]), []);
    const SKELETON = { amount: "\u00A0", eq: "\u00A0" }; // espaces insécables
    const slots = Array.from({ length: 4 });

// filtre mémoïsé sans dépendances changeantes
    const EQUIV = useMemo(
        () => equivalences.filter((e): e is { amount: string; eq: string } => !!e?.amount && !!e?.eq),
        [equivalences]
    );


    // Action tips for modals (Agir)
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
            {/* === Parallax LAYERS === */}
            {/* Layer 1 - Mountains */}
            <div
                className="fixed inset-0 w-full h-screen pointer-events-none"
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

            {/* Layer 2 - Forest */}
            <div
                className="fixed inset-0 w-full h-screen pointer-events-none"
                style={{ transform: `translateY(${scrollY * layer2Speed}px)`, zIndex: 2 }}
                aria-hidden
            >
                <div className="absolute bottom-0 w-full h-96">
                    <div className="absolute bottom-0 w-full h-64 bg-gradient-to-t from-green-800 to-transparent opacity-80">
                        {Array.from({ length: 15 }).map((_, i) => (
                            <div
                                key={i}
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

            {/* Layer 3 - Hills */}
            <div
                className="fixed inset-0 w-full h-screen pointer-events-none"
                style={{ transform: `translateY(${scrollY * layer3Speed}px)`, zIndex: 3 }}
                aria-hidden
            >
                <div className="absolute bottom-0 w-full">
                    <svg className="w-full h-80" preserveAspectRatio="none" viewBox="0 0 1440 320">
                        <path
                            fill="rgba(34, 197, 94, 0.6)"
                            d="M0,192L48,176C96,160,192,128,288,128C384,128,480,160,576,186.7C672,213,768,235,864,213.3C960,192,1056,128,1152,106.7C1248,85,1344,107,1392,117.3L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                        />
                    </svg>
                </div>
            </div>

            {/* Layer 4 - Foreground */}
            <div
                className="fixed inset-0 w-full h-screen pointer-events-none"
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
                    <div className="absolute bottom-0 w-full h-20 bg-gradient-to-t from-green-700 to-transparent opacity-60" />
                </div>
            </div>

            {/* === CONTENT on top of layers === */}
            <div className="relative z-10">
                {/* AWARENESS SLIDE */}
                <section id="awareness" ref={awarenessRef} className="min-h-[85vh] flex items-center justify-center px-6">
                    <div className="text-center text-white drop-shadow-xl">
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
                        <p className="max-w-2xl mx-auto text-lg opacity-90 mb-8">
                            Visualisez ce que représente le CO₂ pour mieux prioriser vos actions.
                        </p>
                        <div className="text-center text-white drop-shadow-xl isolate"> {/* <— ajoute isolate */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
                                {slots.map((_, i) => {
                                    const it = EQUIV[i] ?? SKELETON;
                                    const isSkeleton = !EQUIV[i];
                                    return (
                                        <div
                                            key={`equiv-${i}`}
                                            className={`rounded-2xl p-4 border border-white/10 min-h-[104px] ${
                                                isSkeleton ? "bg-white/10" : "bg-black/40 backdrop-blur"
                                            }`}
                                        >
                                            <div className={`text-2xl font-bold ${isSkeleton ? "opacity-0" : ""}`}>{it.amount}</div>
                                            <div className={`${isSkeleton ? "opacity-0" : "opacity-90"}`}>{it.eq}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* HERO */}
                <section className="min-h-[85vh] flex items-center justify-center px-4">
                    <div className="text-center text-white drop-shadow-xl">
                        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
                            Mesurez, comprenez, <span className="text-emerald-300">réduisez</span> votre empreinte carbone
                        </h1>
                        <p className="max-w-2xl mx-auto text-lg md:text-xl opacity-90 mb-8">
                            EcoLive vous aide à estimer votre empreinte, à suivre vos progrès et à relever des défis motivants.
                        </p>
                        <div className="flex gap-3 justify-center">
                            <Button asChild size="lg" className="bg-black text-white border border-black hover:bg-white hover:text-black transition-colors">
                                <Link to="/signup">S’inscrire</Link>
                            </Button>
                            <Button asChild size="lg" className="bg-white text-black border border-black hover:bg-black hover:text-white transition-colors">
                                <Link to="/ranking">Voir le classement</Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* CARDS bound to frames */}
                <section className="py-14 px-4">
                    <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                        <Card role="button" aria-label="Aller à Comprendre" className="p-6 hover:shadow-xl transition cursor-pointer" onClick={scrollTo(comprendreRef)}>
                            <h3 className="font-semibold text-lg mb-2">Comprendre</h3>
                            <p className="text-sm text-muted-foreground">
                                Un questionnaire initial estime votre empreinte (transport, logement, alimentation, …).
                            </p>
                            <div className="mt-4 text-sm underline">Aller à la section</div>
                        </Card>

                        <Card role="button" aria-label="Aller à Agir" className="p-6 hover:shadow-xl transition cursor-pointer" onClick={scrollTo(agirRef)}>
                            <h3 className="font-semibold text-lg mb-2">Agir</h3>
                            <p className="text-sm text-muted-foreground">
                                Des conseils classés par impact et effort pour prioriser vos actions.
                            </p>
                            <div className="mt-4 text-sm underline">Aller à la section</div>
                        </Card>

                        <Card role="button" aria-label="Aller à Se motiver" className="p-6 hover:shadow-xl transition cursor-pointer" onClick={scrollTo(motiverRef)}>
                            <h3 className="font-semibold text-lg mb-2">Se motiver</h3>
                            <p className="text-sm text-muted-foreground">
                                Défis, badges et classement pour rester engagé dans la durée.
                            </p>
                            <div className="mt-4 text-sm underline">Aller à la section</div>
                        </Card>
                    </div>
                </section>

                {/* FRAMES (sections) */}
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
                    <div className="max-w-4xl text-center">
                        <h2 className="text-4xl md:text-5xl font-bold mb-6 text-purple-800">Agir</h2>
                        <p className="text-lg text-gray-700 leading-relaxed mb-8">
                            Explorez des actions concrètes classées par impact et effort. Choisissez votre niveau de contrainte et avancez pas-à-pas.
                        </p>

                        <div className="flex flex-wrap gap-3 justify-center">
                            {ACTIONS.map((a) => (
                                <Dialog key={a.key}>
                                    <DialogTrigger asChild>
                                        <button
                                            className={`px-4 py-2 ${a.color} text-white rounded-full cursor-pointer shadow hover:opacity-90 transition`}
                                            aria-label={`Conseils ${a.label}`}
                                        >
                                            {a.label}
                                        </button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Conseils — {a.label}</DialogTitle>
                                        </DialogHeader>
                                        <ul className="space-y-3 text-left text-gray-700">
                                            {a.tips.map((t, i) => (
                                                <li key={i} className="p-3 rounded-lg border bg-white">
                                                    <div className="font-semibold">{t.level}</div>
                                                    <div className="text-sm text-gray-600">{t.text}</div>
                                                </li>
                                            ))}
                                        </ul>
                                    </DialogContent>
                                </Dialog>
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

                {/* FOOTER */}
                <footer className="relative bg-gray-900 text-white py-16 px-4">
                    <div className="max-w-6xl mx-auto text-center">
                        <h3 className="text-2xl md:text-3xl font-bold mb-3">Fin du voyage</h3>
                        <p className="text-base md:text-lg opacity-80">Merci d'avoir exploré cette page, nous vous invitons à rejoindre notre communauté tout simplement en vous inscrivant grâce au bouton vert ↑.</p>
                    </div>
                </footer>
            </div>
        </div>
    );
}