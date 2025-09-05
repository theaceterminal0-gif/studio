
"use client";

import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/auth-provider";
import { BottomNav } from "./bottom-nav";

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
                <BottomNav />
                <Toaster />
            </AuthProvider>
        </>
    )
}
