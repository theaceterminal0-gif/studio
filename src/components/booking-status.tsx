"use client";

import { cn } from "@/lib/utils";
import { Circle, CircleCheck, LoaderCircle } from "lucide-react";

const steps = [
  { name: "Payment Complete", status: "complete" },
  { name: "Awaiting Agency Confirmation", status: "current" },
  { name: "Booking Confirmed", status: "upcoming" },
];

export function BookingStatus() {
  return (
    <div aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, stepIdx) => (
          <li
            key={step.name}
            className={cn(
              "relative",
              stepIdx !== steps.length - 1 ? "pr-8 sm:pr-16 flex-1" : ""
            )}
          >
            {step.status === "complete" ? (
              <>
                <div
                  className="absolute inset-0 flex items-center"
                  aria-hidden="true"
                >
                  <div className="h-0.5 w-full bg-primary" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                  <CircleCheck className="h-5 w-5 text-white" />
                </div>
              </>
            ) : step.status === "current" ? (
              <>
                <div
                  className="absolute inset-0 flex items-center"
                  aria-hidden="true"
                >
                  <div className="h-0.5 w-full bg-gray-200" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-background">
                  <LoaderCircle className="h-5 w-5 text-primary animate-spin" />
                </div>
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0 flex items-center"
                  aria-hidden="true"
                >
                  <div className="h-0.5 w-full bg-gray-200" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-background">
                  <Circle className="h-5 w-5 text-gray-400" />
                </div>
              </>
            )}
            <div className="absolute top-10 w-max text-center" style={{ left: '50%', transform: 'translateX(-50%)'}}>
                <p className="text-xs text-muted-foreground">{step.name}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
