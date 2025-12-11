import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import DashboardPage from "@/pages/DashboardPage";
import RankingPage from "@/pages/RankingPage";
import SignInPage from "@/pages/SignInPage.tsx";
import SignUpPage from "@/pages/SignUpPage.tsx";
import QuestionaryIntroPage from "@/pages/QuestionaryIntroPage.tsx";
import QuestionaryPage from "@/pages/QuestionaryPage.tsx";
import SummaryPage from "@/pages/SummaryPage.tsx";

import ProfilPage from "@/pages/ProfilPage.tsx";
import GroupDetailPage from "@/pages/groups/GroupDetailPage.tsx";
import GroupsListPage from "@/pages/groups/GroupsListPage.tsx";
import CreateGroupPage from "@/pages/groups/CreateGroupPage.tsx";
import ProfilUserData from "@/pages/ProfilUserData.tsx";
import SetUpProfil from "@/pages/SetUpProfil.tsx";
import AdminChallengeManagement from "@/pages/AdminCreateChallengePage.tsx";
import AdminStatsDashboard from "@/pages/AdminDashboardPage.tsx";
import AdminGroupManagement from "@/pages/AdminGroupManagementPage.tsx";
import AdminUserManagement from "@/pages/AdminUserManagementPage.tsx";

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
            { path : "profil", element: <ProfilPage />},
            { path: "questionary-intro", element: <QuestionaryIntroPage /> },
            { path: "questionary", element: <QuestionaryPage /> },
            { path: "summary", element: <SummaryPage/> },
            { path : "profil", element: <ProfilPage />},
            { path : "profilData", element: <ProfilUserData />},
            { path : "groups", element : <GroupsListPage />},
            { path : "groups/:id", element : <GroupDetailPage />},
            { path : "groups/create", element : <CreateGroupPage />},
            { path : "setUpProfil", element : <SetUpProfil />},
            { path : "adminChallenge", element : <AdminChallengeManagement />},
            { path : "adminDashboard", element : <AdminStatsDashboard />},
            { path : "adminGroup", element : <AdminGroupManagement />},
            { path : "adminUser", element : <AdminUserManagement />},

        ],
    },
]);

