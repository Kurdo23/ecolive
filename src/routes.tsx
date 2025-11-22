import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import DashboardPage from "@/pages/DashboardPage";
import RankingPage from "@/pages/RankingPage";
import SignInPage from "@/pages/SignInPage.tsx";
import SignUpPage from "@/pages/SignUpPage.tsx";
import ProfilPage from "@/pages/ProfilPage.tsx";
import GroupDetailPage from "@/pages/groups/GroupDetailPage.tsx";
import GroupsListPage from "@/pages/groups/GroupsListPage.tsx";
import CreateGroupPage from "@/pages/groups/CreateGroupPage.tsx";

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
            { path : "groups", element : <GroupsListPage />},
            { path : "groups/:id", element : <GroupDetailPage />},
            { path : "groups/create", element : <CreateGroupPage />}
        ],
    },
]);

