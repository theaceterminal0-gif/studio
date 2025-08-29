"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Armchair, Star, User, Users, Smile, Frown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Schedule } from "@/lib/types";
import { Button } from "@/components/ui/button";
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
const womenSeats = ["1", "2"];
const elderlySeats = ["3", "4"];

export function SeatMap({ schedule }: { schedule: Schedule }) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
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
        const isWomen = womenSeats.includes(seatId);
        const isElderly = elderlySeats.includes(seatId);
        const isWindow = colIndex === 0 || colIndex === schedule.seatLayout.cols - 1;

        let seatIcon = <Armchair className="w-6 h-6" />;
        if (isElderly) seatIcon = <Smile className="w-6 h-6" />;

        return (
          <button
            key={`${rowIndex}-${colIndex}`}
            onClick={() => handleSeatClick(seatId)}
            className={cn(
              "flex flex-col items-center justify-center rounded-md text-xs transition-colors p-1 relative",
              isBooked
                ? "text-muted-foreground/50 bg-secondary/30 cursor-not-allowed"
                : "hover:bg-muted",
              isSelected && "bg-primary text-primary-foreground",
              !isSelected &&
                !isBooked &&
                isWomen &&
                "text-pink-600 bg-pink-100",
              !isSelected &&
                !isBooked &&
                isElderly &&
                "text-amber-600 bg-amber-100",
              !isSelected &&
                !isBooked &&
                !isWomen &&
                !isElderly &&
                "text-green-600 bg-green-100"
            )}
            disabled={isBooked}
          >
            {isWindow && !isBooked && <Star className="w-3 h-3 absolute top-0 right-0 text-yellow-400 fill-yellow-400" />}
            {seatIcon}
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
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4 text-sm">
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md border flex items-center justify-center bg-green-100"><Armchair className="w-4 h-4 text-green-600"/></div>
                <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-primary flex items-center justify-center"><User className="w-4 h-4 text-primary-foreground"/></div>
                <span>Selected</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-secondary/30 flex items-center justify-center"><Armchair className="w-4 h-4 text-muted-foreground/50"/></div>
                <span>Booked</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-pink-100 flex items-center justify-center"><Armchair className="w-4 h-4 text-pink-600"/></div>
                <span>Women</span>
            </div>
             <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-amber-100 flex items-center justify-center"><Smile className="w-4 h-4 text-amber-600"/></div>
                <span>Elderly</span>
            </div>
            <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400"/>
                <span>Window Seat</span>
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
