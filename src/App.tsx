import './App.css'
import {AuthProvider} from '@/state/AuthProvider';
import {RouterProvider} from "react-router-dom";
import {router} from "@/routes.tsx";
import AdminDashboardPage from "@/pages/AdminDashboardPage.tsx";
import AdminUserManagementPage from "@/pages/AdminUserManagementPage.tsx";


/*<RouterProvider router={router}/>*/
export default function App() {
    return (
        <AuthProvider>
        <AdminUserManagementPage/>
        </AuthProvider>
    )
}
