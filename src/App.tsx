import './App.css'
import {RouterProvider} from "react-router-dom";
import {router} from "@/routes.tsx";
import {AuthProvider} from '@/provider/AuthProvider.tsx';
import { Toaster } from "@/components/ui/sonner";
import {Snowfall} from "react-snowfall";

export default function App() {
    return (
        <AuthProvider>
            <RouterProvider router={router} />
            <Snowfall
                color="#ffffff"
                snowflakeCount={150}
                speed={[0.5, 1.5]}
                wind={[-0.5, 1.0]}
                radius={[0.5, 3.0]}
                style={{
                    position: 'fixed',
                    zIndex: 50,
                    pointerEvents: 'none',
                }}
            />
            <Toaster />
        </AuthProvider>
    );
}
