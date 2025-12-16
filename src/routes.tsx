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

import GroupDetailPage from "@/pages/groups/GroupDetailPage.tsx";
import GroupsListPage from "@/pages/groups/GroupsListPage.tsx";
import CreateGroupPage from "@/pages/groups/CreateGroupPage.tsx";
import SetUpProfil from "@/pages/SetUpProfil.tsx";
import AdminGroupManagementPage from "@/pages/admin/AdminGroupManagementPage.tsx";
import AdminUserManagementPage from "@/pages/admin/AdminUserManagementPage.tsx";
import AdminStatsDashboardPage from "@/pages/admin/AdminStatsDashboardPage.tsx";
import AdminPageChallenge from "@/pages/admin/AdminPageChallenge.tsx";
import AdminChallengeManagementPage from "@/pages/admin/AdminChallengeManagementPage.tsx";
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
            { path: "profil", element: <ProfilPage /> },
            { path: "signin", element: <SignInPage /> },
            { path: "signup", element: <SignUpPage /> },
            { path: "questionary-intro", element: <QuestionaryIntroPage /> },
            { path: "questionary", element: <QuestionaryPage /> },
            { path: "summary", element: <SummaryPage/> },
            { path : "groups", element : <GroupsListPage />},
            { path : "groups/:id", element : <GroupDetailPage />},
            { path : "groups/create", element : <CreateGroupPage />},
            { path : "setUpProfil", element : <SetUpProfil />},
            { path : "adminGroup", element : <AdminGroupManagementPage />},
            { path : "adminUser", element : <AdminUserManagementPage />},
            { path : "adminDefi", element : <AdminPageChallenge />},
            { path : "adminDefi2", element : <AdminChallengeManagementPage />},
            { path : "adminStats", element : <AdminStatsDashboardPage />}

        ],
    },
]);

