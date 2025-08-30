
"use client";

import { useState, useEffect } from 'react';
import { Bus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function OpeningAnimation({ onAnimationEnd }: { onAnimationEnd: () => void }) {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 100),       // Fade in bus and bubble
            setTimeout(() => setStep(2), 2000),      // Fade out bubble
            setTimeout(() => setStep(3), 2500),      // Start bus moving and path drawing
            setTimeout(() => setStep(4), 6500),      // Fade out everything
            setTimeout(onAnimationEnd, 7500) // End of animation
        ];

        return () => timers.forEach(clearTimeout);
    }, [onAnimationEnd]);

    const pathD = "M -100 300 Q 200 50 400 300 T 1000 300";

    return (
        <div className={cn(
            "fixed inset-0 bg-background z-50 flex items-center justify-center overflow-hidden transition-opacity duration-1000",
            step === 4 ? "opacity-0" : "opacity-100"
        )}>
           <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid meet">
                {/* S-Curve Path */}
                <path
                    id="animation-path"
                    d={pathD}
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth="4"
                    strokeDasharray="2000"
                    strokeDashoffset="2000"
                    fill="transparent"
                    className={cn(step >= 3 && 'animate-draw-path')}
                />
                
                {/* Bus */}
                <g>
                    {/* This animateMotion element is what moves the group along the path */}
                    <animateMotion
                        begin={step === 3 ? '0s' : 'indefinite'}
                        dur="4s"
                        fill="freeze"
                        path={pathD}
                        rotate="auto"
                    />
                     <animateTransform 
                        attributeName="transform"
                        type="scale"
                        begin={step === 3 ? '0s' : 'indefinite'}
                        values="1; 1; 0.1"
                        keyTimes="0; 0.5; 1"
                        dur="4s"
                        fill="freeze"
                    />

                    <foreignObject x="-25" y="-25" width="50" height="50">
                        <div className="w-full h-full flex items-center justify-center">
                            <Bus className={cn(
                                "w-12 h-12 text-primary transition-opacity duration-500",
                                step >= 1 ? 'opacity-100' : 'opacity-0'
                            )} />
                        </div>
                    </foreignObject>

                     {/* Speech Bubble */}
                    <foreignObject x="40" y="-40" width="100" height="50">
                        <div className={cn(
                            "bg-card border rounded-lg px-3 py-1 shadow-lg relative transition-opacity duration-300",
                             step === 1 ? 'opacity-100 animate-fade-in' : 'opacity-0'
                        )}>
                            <p className="text-sm font-semibold">Lets go...</p>
                            <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-card"></div>
                        </div>
                    </foreignObject>
                </g>
           </svg>
        </div>
    );
}
