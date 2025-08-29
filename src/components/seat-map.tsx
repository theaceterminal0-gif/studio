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
    className="h-6 w-6"
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 14v7" />
    <path d="m10 12-6.5 5.5" />
    <path d="m14 12 6.5 5.5" />
  </svg>
);

export function SeatMap({ schedule }: { schedule: Schedule }) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const router = useRouter();
  const { toast } = useToast();

  const handleSeatClick = (seatId: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((s) => s !== seatId);
      }
      if (prev.length < 3) {
        return [...prev, seatId];
      }
      toast({
        title: "Selection Limit Reached",
        description: "You can select up to 3 preferred seats.",
        variant: "destructive",
      });
      return prev;
    });
  };

  let seatCounter = 0;
  const seatGrid = schedule.seatLayout.layout.map((row, rowIndex) => {
    let seatInRowCounter = 0;
    return row.map((seatType, colIndex) => {
      if (seatType === "seat") {
        seatCounter++;
        seatInRowCounter++;
        const seatId = `${String.fromCharCode(64 + seatInRowCounter)}${rowIndex}`;
        const isSelected = selectedSeats.includes(seatId);
        return (
          <button
            key={`${rowIndex}-${colIndex}`}
            onClick={() => handleSeatClick(seatId)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-md border text-xs transition-colors",
              isSelected
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card hover:bg-accent hover:border-accent-foreground",
              "relative"
            )}
          >
            {seatId}
            {isSelected && (
              <Star className="absolute -top-1 -right-1 h-3 w-3 fill-accent text-accent" />
            )}
          </button>
        );
      }
      if (seatType === "driver") {
        return (
          <div
            key={`${rowIndex}-${colIndex}`}
            className="flex aspect-square items-center justify-center"
          >
            <SteeringWheelIcon />
          </div>
        );
      }
      return <div key={`${rowIndex}-${colIndex}`} />;
    });
  });

  const canProceed = selectedSeats.length > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div className="md:col-span-2">
        <p className="text-center text-sm text-muted-foreground mb-4 bg-accent/20 border border-dashed border-accent p-3 rounded-lg">
          Select up to 3 preferred seats. Your final seat will be confirmed by the bus operator.
        </p>
        <Card>
          <CardContent className="p-4">
            <div
              className="grid gap-2"
              style={{
                gridTemplateColumns: `repeat(${schedule.seatLayout.cols}, minmax(0, 1fr))`,
              }}
            >
              {seatGrid}
            </div>
          </CardContent>
        </Card>
      </div>
      <div>
        <Card className="sticky top-24">
          <CardHeader>
            <h3 className="text-lg font-semibold">Your Preferences</h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-md border bg-card" />
                <span>Available for Request</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-md border bg-primary text-primary-foreground flex items-center justify-center">
                  <Armchair className="h-4 w-4" />
                </div>
                <span>Your Preference</span>
              </div>
              <div>
                <h4 className="font-semibold mb-2 mt-4">Selected Seats:</h4>
                {selectedSeats.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((seat, index) => (
                      <Badge key={seat} variant="secondary" className="text-base">
                        {index + 1}. {seat}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Please select your preferred seats from the map.
                  </p>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              asChild
              className="w-full"
              disabled={!canProceed}
            >
              <Link href={`/payment/${schedule.id}?seats=${selectedSeats.join(',')}`}>
                Proceed to Payment
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
