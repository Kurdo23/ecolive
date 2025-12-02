import './App.css'
import {AuthProvider} from '@/state/AuthProvider';
import {RouterProvider} from "react-router-dom";
import {router} from "@/routes.tsx";
import AdminGroupManagement from "@/pages/AdminGroupManagementPage.tsx";
import AdminCreateChallengePage from "@/pages/AdminCreateChallengePage.tsx";
import AdminDashboardPage from "@/pages/AdminDashboardPage.tsx";

/*<RouterProvider router={router}/>*/
export default function App() {
    return (
        <AuthProvider>
           <AdminDashboardPage/>
        </AuthProvider>
    )
}
