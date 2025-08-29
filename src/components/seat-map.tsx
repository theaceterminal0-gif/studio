"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Armchair, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Schedule } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "./ui/separator";

const SteeringWheelIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-8 w-8 text-muted-foreground"
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 14v7" />
    <path d="m10 12-6.5 5.5" />
    <path d="m14 12 6.5 5.5" />
  </svg>
);

const bookedSeats = ["18", "19", "20", "6", "7", "9", "10"];

export function SeatMap({ schedule }: { schedule: Schedule }) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>(["21","22"]);
  const router = useRouter();
  const { toast } = useToast();

  const handleSeatClick = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return;

    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      return [...prev, seatId];
    });
  };

  let seatCounter = 0;
  const seatGrid = schedule.seatLayout.layout.map((row, rowIndex) => {
    return row.map((seatType, colIndex) => {
      if (seatType === "seat") {
        seatCounter++;
        const seatId = seatCounter.toString();
        const isSelected = selectedSeats.includes(seatId);
        const isBooked = bookedSeats.includes(seatId);

        return (
          <button
            key={`${rowIndex}-${colIndex}`}
            onClick={() => handleSeatClick(seatId)}
            className={cn(
              "flex flex-col items-center justify-center rounded-md text-xs transition-colors p-1",
              isBooked ? "text-muted-foreground cursor-not-allowed" : "hover:bg-muted",
              isSelected
                ? "bg-accent text-accent-foreground"
                : "text-foreground",
              "relative"
            )}
            disabled={isBooked}
          >
            <Armchair className="w-6 h-6" />
            <span className="mt-1">{seatId}</span>
          </button>
        );
      }
      if (seatType === "driver" && colIndex === 0) {
        return (
          <div
            key={`${rowIndex}-${colIndex}`}
            className="flex aspect-square items-center justify-center col-span-1"
          >
            <SteeringWheelIcon />
          </div>
        );
      }
      if (seatType === 'door') {
        return (
            <div key={`${rowIndex}-${colIndex}`} className="flex items-center justify-center text-sm font-medium text-muted-foreground -rotate-90">
                DOOR
            </div>
        )
      }
      return <div key={`${rowIndex}-${colIndex}`} />;
    });
  });

  const canProceed = selectedSeats.length > 0;
  const totalCost = selectedSeats.length * schedule.price;

  return (
    <div>
        <div className="flex justify-around mb-4 text-sm">
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md border" />
                <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-accent" />
                <span>Selected</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-secondary/50" />
                <span>Booked</span>
            </div>
        </div>

        <div className="relative p-4 border-2 border-muted-foreground rounded-t-xl rounded-b-md">
             <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${schedule.seatLayout.cols}, minmax(0, 1fr))`,
              }}
            >
              {seatGrid}
            </div>
        </div>

        <Separator className="my-4" />

        <div className="space-y-2 text-sm">
            <div className="flex justify-between">
                <span className="text-muted-foreground">Ticket Price</span>
                <span className="font-semibold">₹ {schedule.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Total Price</span>
                <span className="font-semibold">₹ {totalCost.toLocaleString()}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Selected Seat</span>
                <span className="font-semibold">{selectedSeats.join(', ')}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Passenger Name</span>
                <span className="font-semibold">John Doe</span>
            </div>
        </div>

        <Button
            asChild
            className="w-full mt-4 h-12"
            disabled={!canProceed}
        >
            <Link href={`/payment/${schedule.id}?seats=${selectedSeats.join(',')}`}>
            Pay Now
            </Link>
        </Button>
    </div>
  );
}
