
"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/auth-provider";
import { OpeningAnimation } from "@/components/opening-animation";

export function AppBody({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const [showAnimation, setShowAnimation] = useState(true);
    const [isAnimationFinished, setIsAnimationFinished] = useState(false);

    useEffect(() => {
        if (pathname === '/') {
            setShowAnimation(true);
            setIsAnimationFinished(false);
        } else {
            setShowAnimation(false);
            setIsAnimationFinished(true);
        }
    }, [pathname]);

    const handleAnimationEnd = () => {
        setIsAnimationFinished(true);
    }
    
    const shouldShowAnimation = pathname === '/' && !isAnimationFinished;

    return (
        <>
            {shouldShowAnimation && <OpeningAnimation onAnimationEnd={handleAnimationEnd} />}
            <div className={shouldShowAnimation ? 'hidden' : ''}>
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
