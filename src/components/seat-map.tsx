
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { User, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Schedule } from "@/lib/types";
import { Button } from "@/components/ui/button";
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

const SeatIcon = ({ className }: { className?: string }) => (
    <div className={cn("w-6 h-8 border-2 rounded-md", className)}></div>
)


export function SeatMap({ schedule, bookedSeats, onProceed }: { schedule: Schedule, bookedSeats: string[], onProceed: (seats: string[]) => void }) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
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

  const handleProceedToPayment = () => {
    if (selectedSeats.length === 0) {
      toast({
        title: "No Seats Selected",
        description: "Please select at least one seat to continue.",
        variant: "destructive",
      });
      return;
    }
    onProceed(selectedSeats);
  };

  let seatCounter = 0;
  const seatGrid = Object.values(schedule.seatLayout.layout).map((row, rowIndex) => {
    return row.map((seatType, colIndex) => {
      if (seatType === "seat") {
        seatCounter++;
        const seatId = seatCounter.toString();
        const isSelected = selectedSeats.includes(seatId);
        const isBooked = bookedSeats.includes(seatId);
        const isWindow = colIndex === 0 || colIndex === schedule.seatLayout.cols - 1;

        return (
          <button
            key={`${rowIndex}-${colIndex}`}
            onClick={() => handleSeatClick(seatId)}
            className={cn(
              "flex flex-col items-center justify-center rounded-md text-xs transition-colors p-1 relative",
              isBooked
                ? "cursor-not-allowed"
                : "hover:bg-muted",
            )}
            disabled={isBooked}
          >
            {isWindow && !isBooked && <Star className="w-3 h-3 absolute top-0 right-0 text-yellow-400 fill-yellow-400" />}
            <SeatIcon className={cn(
                isBooked ? "border-muted-foreground/50" : "border-muted-foreground",
                isSelected && "border-primary border-4"
            )} />
            <span className="mt-1">{seatId}</span>
          </button>
        );
      }
      if (seatType === "driver" && colIndex === schedule.seatLayout.cols - 1) {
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

  const totalCost = selectedSeats.length * schedule.price;

  return (
    <div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4 text-sm">
            <div className="flex items-center gap-2">
                <SeatIcon className="border-muted-foreground" />
                <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
                <SeatIcon className="border-primary border-4"/>
                <span>Selected</span>
            </div>
             <div className="flex items-center gap-2">
                <SeatIcon className="border-muted-foreground/50" />
                <span>Booked</span>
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
                <span className="font-semibold">Rs. {schedule.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-muted-foreground">Total Price</span>
                <span className="font-semibold">Rs. {totalCost.toLocaleString()}</span>
            </div>
             <div className="flex justify-between">
                <span className="text-muted-foreground">Selected Seat</span>
                <span className="font-semibold">{selectedSeats.join(', ')}</span>
            </div>
        </div>

        <Button
            onClick={handleProceedToPayment}
            className="w-full mt-4 h-12"
        >
            Proceed to Book
        </Button>
    </div>
  );
}
