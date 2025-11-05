import React from "react";


export default function PageHeader({ children }: { children?: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Classement</h1>
            {children}
        </div>
    );
}