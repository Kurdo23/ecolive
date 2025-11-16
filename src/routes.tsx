import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/components/AppShell";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import DashboardPage from "@/pages/DashboardPage";
import RankingPage from "@/pages/RankingPage";
import SignInPage from "@/pages/SignInPage.tsx";
import SignUpPage from "@/pages/SignUpPage.tsx";
import QuestionnaireIntroPage from "@/pages/QuestionnaireIntroPage.tsx";
import QuestionnairePage from "@/pages/QuestionnairePage.tsx";


// todo import HomePage from "@/pages/HomePage"; version simple



export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppShell />,
        children: [
            { index: true, element: <HomePageParallax /> },
            { path: "dashboard", element: <DashboardPage /> },
            { path: "ranking", element: <RankingPage /> },
            { path: "signin", element: <SignInPage /> },
            { path: "signup", element: <SignUpPage /> },
            { path: "questionnaire-intro", element: <QuestionnaireIntroPage /> },
            { path: "questionnaire", element: <QuestionnairePage /> },
        ],
    },
]);


