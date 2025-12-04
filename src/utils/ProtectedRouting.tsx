import { useAuthStore } from "@/store/useAuthContextStore";
import {Navigate} from "react-router-dom";
import type {PropsWithChildren} from "react";

export function AdminRoute({children}:PropsWithChildren){
    const  user  = useAuthStore().session?.user;
    const role = user?.user_metadata?.role;

    console.log("Test admin route: " + user)
    console.log("Test admin route: " + role)
    if (role !== "admin") return <Navigate to="/" replace />
    return children;
}