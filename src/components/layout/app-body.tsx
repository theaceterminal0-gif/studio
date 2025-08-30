
"use client";

import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/auth-provider";

export function AppBody({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <AuthProvider>
                <div className="relative flex min-h-screen flex-col bg-background">
                    {children}
                </div>
                <Toaster />
            </AuthProvider>
        </>
    )
}
