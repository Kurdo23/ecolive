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
            { path: "questionnaire-intro", element: <QuestionaryIntroPage /> },
            { path: "questionnaire", element: <QuestionaryPage /> },
            { path: "summary", element: <SummaryPage userId={"78273e1f-25d9-4d5f-b9a6-48a577c1bc19"} currentQuestionaryId={1} /> },
        ],
    },
]);


