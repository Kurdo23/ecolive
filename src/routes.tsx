import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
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
import ProfilPage from "@/pages/ProfilPage.tsx";
import AdminCreateChallengePage from "@/pages/AdminCreateChallengePage.tsx";
import AdminDashboardPage from "@/pages/AdminDashboardPage.tsx";
import AdminGroupManagementPage from "@/pages/AdminGroupManagementPage.tsx";
import AdminUserManagementPage from "@/pages/AdminUserManagementPage.tsx";

import CreateChallengePage from "@/pages/challenges/CreateChallengePage.tsx";
import ChallengeDetailPage from "@/pages/challenges/ChallengeDetailPage.tsx";
import EditChallengePage from "@/pages/challenges/EditChallengePage.tsx";
import ProfilPage from "@/pages/ProfilPage.tsx";

// todo import HomePage from "@/pages/HomePage"; version simple


export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppShell />,
        children: [
            //todo version simple { index: true, element: <HomePage /> },
            { index: true, element: <HomePageParallax /> },
            { path: "dashboard", element: <DashboardPage /> },
            { path: "ranking", element: <RankingPage /> },
            { path: "signin", element: <SignInPage /> },
            { path: "signup", element: <SignUpPage /> },
            { path: "auth/callback", element: <AuthCallbackPage /> },
            { path: "questionary-intro", element: <QuestionaryIntroPage /> },
            { path: "questionary", element: <QuestionaryPage /> },
            { path: "summary", element: <SummaryPage/> },
            { path : "groups", element : <GroupsListPage />},
            { path : "groups/:id", element : <GroupDetailPage />},
            { path : "groups/create", element : <CreateGroupPage />},
            { path : "groups/:idGroup/challenges/create", element : <CreateChallengePage />},
            { path : "challenges/:idChallenge", element : <ChallengeDetailPage />},
            { path : "challenges/:idChallenge/edit", element : <EditChallengePage />},
            { path : "setUpProfil", element : <SetUpProfil />},
            { path : "profil", element : <ProfilPage />},
            { path : "create-challenge", element : <AdminCreateChallengePage />},
            { path : "admin-dashboard", element : <AdminDashboardPage />},
            { path : "group-management", element : <AdminGroupManagementPage />},
            { path : "user-management", element : <AdminUserManagementPage />},

        ],
    },
]);

