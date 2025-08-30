
"use client";

import { useState, useEffect } from 'react';
import { Bus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function OpeningAnimation({ onAnimationEnd }: { onAnimationEnd: () => void }) {
    const [step, setStep] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 100),       // Bus appears, starts moving to middle
            setTimeout(() => setStep(2), 2100),      // Bus stops, bubble appears
            setTimeout(() => setStep(3), 4100),      // Bubble disappears, bus continues
            setTimeout(() => setStep(4), 6500),      // Fade out everything
            setTimeout(onAnimationEnd, 7500)         // End of animation
        ];

        return () => timers.forEach(clearTimeout);
    }, [onAnimationEnd]);

    // New path: Starts top-left, dips down, then across
    const pathD = "M 150 150 C 250 400, 400 100, 550 250 S 700 350, 850 300";

    return (
        <div className={cn(
            "fixed inset-0 bg-background z-50 flex items-center justify-center overflow-hidden transition-opacity duration-1000",
            step === 4 ? "opacity-0" : "opacity-100"
        )}>
           <div style={{ perspective: '1000px' }}>
                <svg 
                    width="100%" 
                    height="100%" 
                    viewBox="0 0 800 600" 
                    preserveAspectRatio="xMidYMid meet"
                    style={{ transform: 'rotateX(50deg) scale(0.9)', transformStyle: 'preserve-3d' }}
                >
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
                        style={{ animationDuration: '2.5s' }}
                    />
                    
                    {/* Bus */}
                    <g>
                        {/* This animateMotion element is what moves the group along the path */}
                        <animateMotion
                            begin={step === 1 ? '0s' : 'indefinite'}
                            dur="6.5s" // Total duration for the full path
                            fill="freeze"
                            path={pathD}
                            keyPoints="0; 0.4; 1" // Start -> Pause Point -> End
                            keyTimes="0; 0.3; 1"  // 30% of time to get to pause point
                            calcMode="spline"
                            keySplines="0.42 0 0.58 1; 0.42 0 0.58 1"
                            rotate="auto"
                        />

                        <foreignObject x="-50" y="-50" width="100" height="100">
                            <div className="w-full h-full flex items-center justify-center">
                                <Bus className={cn(
                                    "w-24 h-24 text-primary transition-opacity duration-500",
                                    step >= 1 ? 'opacity-100' : 'opacity-0'
                                )} />
                            </div>
                        </foreignObject>

                        {/* Speech Bubble */}
                        <foreignObject x="70" y="-40" width="100" height="50" style={{ transform: 'rotateX(-50deg)'}}>
                            <div className={cn(
                                "bg-card border rounded-lg px-3 py-1 shadow-lg relative transition-opacity duration-300",
                                step === 2 ? 'opacity-100 animate-fade-in' : 'opacity-0'
                            )}>
                                <p className="text-sm font-semibold">Lets go...</p>
                                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-card"></div>
                            </div>
                        </foreignObject>
                    </g>
            </svg>
           </div>
        </div>
    );
}
