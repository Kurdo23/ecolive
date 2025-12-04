import './App.css'
import {AuthProvider} from '@/state/AuthProvider';
import {RouterProvider} from "react-router-dom";
import {router} from "@/routes.tsx";


/*<RouterProvider router={router}/>*/
export default function App() {
    return (
        <AuthProvider>
           <RouterProvider router={router}/>
        </AuthProvider>
    )
}
