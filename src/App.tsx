import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import { supabase } from "./api/supabaseClient";
import DashboardPage from "./pages/DashboardPage.tsx";
import RankingPage from "./pages/RankingPage.tsx"; // ✅ page classement utilisateurs
import CompanyRankingPage from "./pages/CompanyRankingPage.tsx"; // ✅ page classement entreprises

interface User {
    idUser?: number;
    id?: number;
    name?: string;
    email?: string;
    isAdmin?: boolean;
    xp?: number;
}

function Home() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            setErrorMsg(null);
            try {
                const { data, error } = await supabase.from("User").select("*");
                if (error) throw error;
                setUsers(data || []);
            } catch (err: any) {
                setErrorMsg(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, []);

    return (
        <div style={{ padding: "2rem" }}>
            <h1>Page d'accueil - Test Supabase</h1>

            {/* Liens vers les différentes pages */}
            <nav style={{ margin: "1rem 0" }}>
                <Link to="/dashboard" style={{ marginRight: "1rem", color: "blue" }}>
                    ➜ Aller au Dashboard
                </Link>
                <Link to="/ranking" style={{ marginRight: "1rem", color: "blue" }}>
                    ➜ Voir le Classement utilisateurs
                </Link>
                <Link to="/companies" style={{ color: "blue" }}>
                    ➜ Voir le Classement entreprises
                </Link>
            </nav>

            {loading && <p>Chargement en cours...</p>}
            {errorMsg && <p style={{ color: "red" }}>Erreur: {errorMsg}</p>}

            <ul>
                {users.map((user) => {
                    const key = user.idUser ?? user.id ?? Math.random();
                    return (
                        <li key={key}>
                            {user.name ?? "(Nom absent)"} ({user.email ?? "(Email absent)"}) - Admin:{" "}
                            {user.isAdmin ? "Oui" : "Non"} - XP: {user.xp ?? 0}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export default function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/ranking" element={<RankingPage />} /> {/* Classement utilisateurs */}
                <Route path="/companies" element={<CompanyRankingPage />} /> {/* Classement entreprises */}
            </Routes>
        </Router>
    );
}
