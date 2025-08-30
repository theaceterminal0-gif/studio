
"use client";

import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/auth-provider";
import { OpeningAnimation } from "@/components/opening-animation";

export function AppBody({
    children,
}: {
    children: React.ReactNode;
}) {
    const [showAnimation, setShowAnimation] = useState(false);
    
    useEffect(() => {
        // Check session storage to see if the animation has already been played
        if (!sessionStorage.getItem("hasSeenAnimation")) {
        setShowAnimation(true);
        sessionStorage.setItem("hasSeenAnimation", "true");
        }
    }, []);
    
    const handleAnimationEnd = () => {
        setShowAnimation(false);
    }

    return (
        <>
            {showAnimation && <OpeningAnimation onAnimationEnd={handleAnimationEnd} />}
            <div className={showAnimation ? 'hidden' : ''}>
                <AuthProvider>
                    <div className="relative flex min-h-screen flex-col bg-background">
                        {children}
                    </div>
                    <Toaster />
                </AuthProvider>
            </div>
        </>
    )
}
