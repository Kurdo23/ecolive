import { createBrowserRouter } from "react-router-dom";
import HomePageParallax from "@/pages/HomePageParallax.tsx";
import SignInPage from "@/pages/SignInPage.tsx";
import SignUpPage from "@/pages/SignUpPage.tsx";
import SetUpProfil from "@/pages/SetUpProfil.tsx";
import ProfilPage from "@/pages/ProfilPage.tsx";
import UserProfilePage from "@/pages/UserProfilePage.tsx";
import DashboardPage from "@/pages/DashboardPage.tsx";
import QuestionaryIntroPage from "@/pages/QuestionaryIntroPage.tsx";
import QuestionaryPage from "@/pages/QuestionaryPage.tsx";
import RankingPage from "@/pages/RankingPage.tsx";
import ContactPage from "@/pages/ContactPage.tsx";
import AdminDashboardPage from "@/pages/AdminDashboardPage.tsx";
import AdminUserManagementPage from "@/pages/AdminUserManagementPage.tsx";
import AdminGroupManagementPage from "@/pages/AdminGroupManagementPage.tsx";
import AdminCreateChallengePage from "@/pages/AdminCreateChallengePage.tsx";
import AdminReportsPage from "@/pages/AdminReportsPage.tsx";
import ForceProfileEditPage from "@/pages/ForceProfileEditPage.tsx";
import AuthCallbackPage from "@/pages/AuthCallbackPage.tsx";
import SummaryPage from "@/pages/SummaryPage.tsx";
import GroupsListPage from "@/pages/groups/GroupsListPage.tsx";
import GroupDetailPage from "@/pages/groups/GroupDetailPage.tsx";
import CreateGroupPage from "@/pages/groups/CreateGroupPage.tsx";
import ChallengeDetailPage from "@/pages/challenges/ChallengeDetailPage.tsx";
import CreateChallengePage from "@/pages/challenges/CreateChallengePage.tsx";
import EditChallengePage from "@/pages/challenges/EditChallengePage.tsx";
import { ProtectedRoute } from "@/components/ProtectedRoute.tsx";
import AppShell from "@/components/AppShell.tsx";

export const router = createBrowserRouter([
{
    element: <AppShell />,
    children: [
        {
            path: "/",
            element: <HomePageParallax />,
        },
        {
            path: "/signin",
            element: <SignInPage />,
        },
        {
            path: "/signup",
            element: <SignUpPage />,
        },
        {
            path: "/setUpProfil",
            element: (
                <ProtectedRoute>
                    <SetUpProfil />
                </ProtectedRoute>
            ),
        },
        {
            path: "/profil",
            element: (
                <ProtectedRoute>
                    <ProfilPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/user/:id",
            element: (
                <ProtectedRoute>
                    <UserProfilePage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/dashboard",
            element: (
                <ProtectedRoute>
                    <DashboardPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/questionary-intro",
            element: (
                <ProtectedRoute>
                    <QuestionaryIntroPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/questionary",
            element: (
                <ProtectedRoute>
                    <QuestionaryPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/ranking",
            element: (
                <ProtectedRoute>
                    <RankingPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/contact",
            element: <ContactPage />,
        },
        {
            path: "/auth/callback",
            element: <AuthCallbackPage />,
        },
        {
            path: "/summary",
            element: (
                <ProtectedRoute>
                    <SummaryPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/groups",
            element: (
                <ProtectedRoute>
                    <GroupsListPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/groups/create",
            element: (
                <ProtectedRoute>
                    <CreateGroupPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/groups/:id",
            element: (
                <ProtectedRoute>
                    <GroupDetailPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/groups/:idGroup/challenges/create",
            element: (
                <ProtectedRoute>
                    <CreateChallengePage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/challenges/:id",
            element: (
                <ProtectedRoute>
                    <ChallengeDetailPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/challenges/:id/edit",
            element: (
                <ProtectedRoute>
                    <EditChallengePage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/admin-dashboard",
            element: (
                <ProtectedRoute>
                    <AdminDashboardPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/user-management",
            element: (
                <ProtectedRoute>
                    <AdminUserManagementPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/group-management",
            element: (
                <ProtectedRoute>
                    <AdminGroupManagementPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/create-challenge",
            element: (
                <ProtectedRoute>
                    <AdminCreateChallengePage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/reports-management",
            element: (
                <ProtectedRoute>
                    <AdminReportsPage />
                </ProtectedRoute>
            ),
        },
        {
            path: "/force-profile-edit",
            element: (
                <ProtectedRoute>
                    <ForceProfileEditPage />
                </ProtectedRoute>
            ),
        },
    ]
}
]);
