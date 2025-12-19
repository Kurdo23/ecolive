import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
import { ProtectedRoute, AdminRoute } from "@/components/ProtectedRoute.tsx";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import DashboardPage from "@/pages/DashboardPage";
import RankingPage from "@/pages/RankingPage";
import SignInPage from "@/pages/SignInPage.tsx";
import SignUpPage from "@/pages/SignUpPage.tsx";
import AuthCallbackPage from "@/pages/AuthCallbackPage.tsx";
import QuestionaryIntroPage from "@/pages/QuestionaryIntroPage.tsx";
import QuestionaryPage from "@/pages/QuestionaryPage.tsx";
import SummaryPage from "@/pages/SummaryPage.tsx";

import GroupDetailPage from "@/pages/groups/GroupDetailPage.tsx";
import GroupsListPage from "@/pages/groups/GroupsListPage.tsx";
import CreateGroupPage from "@/pages/groups/CreateGroupPage.tsx";
import SetUpProfil from "@/pages/SetUpProfil.tsx";
import AdminCreateChallengePage from "@/pages/AdminCreateChallengePage.tsx";
import AdminDashboardPage from "@/pages/AdminDashboardPage.tsx";
import AdminGroupManagementPage from "@/pages/AdminGroupManagementPage.tsx";
import AdminUserManagementPage from "@/pages/AdminUserManagementPage.tsx";

import CreateChallengePage from "@/pages/challenges/CreateChallengePage.tsx";
import ChallengeDetailPage from "@/pages/challenges/ChallengeDetailPage.tsx";
import EditChallengePage from "@/pages/challenges/EditChallengePage.tsx";
import ProfilPage from "@/pages/ProfilPage.tsx";
import ContactPage from "@/pages/ContactPage.tsx";

// todo import HomePage from "@/pages/HomePage"; version simple


export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppShell />,
        children: [
            // Public routes
            { index: true, element: <HomePageParallax /> },
            { path: "ranking", element: <RankingPage /> },
            { path: "signin", element: <SignInPage /> },
            { path: "signup", element: <SignUpPage /> },
            { path: "auth/callback", element: <AuthCallbackPage /> },
            { path: "contact", element: <ContactPage /> },

            // Protected routes (require authentication)
            { path: "dashboard", element: <ProtectedRoute><DashboardPage /></ProtectedRoute> },
            { path: "questionary-intro", element: <ProtectedRoute><QuestionaryIntroPage /></ProtectedRoute> },
            { path: "questionary", element: <ProtectedRoute><QuestionaryPage /></ProtectedRoute> },
            { path: "summary", element: <ProtectedRoute><SummaryPage /></ProtectedRoute> },
            { path: "groups", element: <ProtectedRoute><GroupsListPage /></ProtectedRoute> },
            { path: "groups/:id", element: <ProtectedRoute><GroupDetailPage /></ProtectedRoute> },
            { path: "groups/create", element: <ProtectedRoute><CreateGroupPage /></ProtectedRoute> },
            { path: "groups/:idGroup/challenges/create", element: <ProtectedRoute><CreateChallengePage /></ProtectedRoute> },
            { path: "challenges/:idChallenge", element: <ProtectedRoute><ChallengeDetailPage /></ProtectedRoute> },
            { path: "challenges/:idChallenge/edit", element: <ProtectedRoute><EditChallengePage /></ProtectedRoute> },
            { path: "setUpProfil", element: <ProtectedRoute><SetUpProfil /></ProtectedRoute> },
            { path: "profil", element: <ProtectedRoute><ProfilPage /></ProtectedRoute> },
            { path: "contact", element: <ProtectedRoute><ContactPage /></ProtectedRoute> },

            // Admin routes (require admin role)
            { path: "create-challenge", element: <AdminRoute><AdminCreateChallengePage /></AdminRoute> },
            { path: "admin-dashboard", element: <AdminRoute><AdminDashboardPage /></AdminRoute> },
            { path: "group-management", element: <AdminRoute><AdminGroupManagementPage /></AdminRoute> },
            { path: "user-management", element: <AdminRoute><AdminUserManagementPage /></AdminRoute> },
        ],
    },
]);

