

"use client";

import React from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import type { Schedule, ScheduleWithDetails } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "./ui/separator";

const SteeringWheelIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24"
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


export function SeatMap({ schedule, bookedSeats, womenOnlySeats, onProceed }: { 
  schedule: ScheduleWithDetails, 
  bookedSeats: string[], 
  womenOnlySeats: string[], 
  onProceed: (seats: string[]) => void 
}) {
  const [selectedSeats, setSelectedSeats] = React.useState<string[]>([]);
  const { toast } = useToast();

  const seatLayout = schedule.bus.seatLayout;

  const handleSeatClick = (seatId: string) => {
    if (bookedSeats.includes(seatId)) return;

    if (womenOnlySeats.includes(seatId)) {
        // Handle women-only seat logic if needed in the future
    }

    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length >= 3) {
        toast({
          title: "Maximum Seats Selected",
          description: "You can select up to 3 seats per booking.",
          variant: "destructive",
        });
        return prev;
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

  if (!seatLayout) {
    return <div className="text-center text-muted-foreground">Loading seat layout...</div>;
  }

  let seatCounter = 0;

  const totalCost = selectedSeats.length * schedule.price;

  return (
    <div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 mb-4 text-sm">
            <div className="flex items-center gap-2">
                <SeatIcon className="border-muted-foreground" />
                <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
                <SeatIcon className="border-primary border-4"/>
                <span>Selected</span>
            </div>
             <div className="flex items-center gap-2">
                <SeatIcon className="bg-muted-foreground/50" />
                <span>Booked</span>
            </div>
            <div className="flex items-center gap-2">
                <SeatIcon className="border-pink-500 border-2"/>
                <span>For Women</span>
            </div>
        </div>

        <div className="relative p-4 border-2 border-muted rounded-t-xl rounded-b-md">
             <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${seatLayout.cols}, minmax(0, 1fr))`,
              }}
            >
              {seatLayout.layout.map((seatType, index) => {
                const key = `${seatCounter}-${index}`;
                if (seatType === "seat") {
                    seatCounter++;
                    const seatId = seatCounter.toString();
                    const isSelected = selectedSeats.includes(seatId);
                    const isBooked = bookedSeats.includes(seatId);
                    const isForWomen = womenOnlySeats.includes(seatId);

                    return (
                    <button
                        key={key}
                        onClick={() => handleSeatClick(seatId)}
                        className={cn(
                        "flex flex-col items-center justify-center rounded-md text-xs transition-colors p-1 relative",
                        isBooked
                            ? "cursor-not-allowed"
                            : "hover:bg-muted",
                        )}
                        disabled={isBooked}
                    >
                        <SeatIcon className={cn(
                            isBooked ? "bg-muted-foreground/50 border-muted-foreground/50" : "border-muted-foreground",
                            isSelected && "border-primary border-4",
                            isForWomen && !isBooked && "border-pink-500 border-2"
                        )} />
                        <span className="mt-1">{seatId}</span>
                    </button>
                    );
                }
                if (seatType === "driver") {
                    return (
                    <div
                        key={key}
                        className="flex aspect-square items-center justify-center col-span-1"
                    >
                        <SteeringWheelIcon />
                    </div>
                    );
                }
                if (seatType === 'door') {
                    return (
                        <div key={key} className="flex items-center justify-center text-sm font-medium text-muted-foreground -rotate-90">
                            DOOR
                        </div>
                    )
                }
                return <div key={key} />;
              })}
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
            disabled={selectedSeats.length === 0}
        >
            Proceed to Book
        </Button>
    </div>
  );
}
