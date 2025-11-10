import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import RankingPage from "@/pages/RankingPage.tsx";
import DashboardPage from "@/pages/DashboardPage.tsx";
// todo import HomePage from "@/pages/HomePage"; version simple
// import SignInPage from "@/pages/SignInPage";
// import SignUpPage from "@/pages/SignUpPage";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppShell />,
        children: [
            //todo version simple { index: true, element: <HomePage /> },
            { index: true, element: <HomePageParallax /> },
            { path: "dashboard", element: <DashboardPage /> },
            { path: "ranking", element: <RankingPage /> },
            // { path: "signin", element: <SignInPage /> },
            // { path: "signup", element: <SignUpPage /> },
        ],
    },
]);

