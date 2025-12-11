import './App.css'
import {RouterProvider} from "react-router-dom";
import {router} from "@/routes.tsx";
import {AuthProvider} from '@/provider/AuthProvider.tsx';
import { Toaster } from "@/components/ui/sonner";

export default function App() {
    return (
        <AuthProvider>
            <RouterProvider router={router} />
            <Toaster />
        </AuthProvider>
    );
}
