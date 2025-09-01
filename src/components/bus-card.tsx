
import Link from "next/link";
import { Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { ScheduleWithDetails, Amenity } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

type BusCardProps = {
  schedule: ScheduleWithDetails;
  onBookNow?: () => void;
};

export function BusCard({ schedule, onBookNow }: BusCardProps) {
  const route = schedule.route;

  return (
    <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-xl">
      <CardContent className="p-4">
        <div className="grid grid-cols-[1fr_auto] gap-4">
          <div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                <p>Departure On</p>
                <p className="font-semibold text-foreground">{schedule.departure}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Total Travel Time</p>
                <p className="font-semibold text-foreground">{schedule.duration}</p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Seat</p>
                <p className="font-semibold text-foreground">21</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
                <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <div className="w-0.5 h-6 bg-border" />
                    <div className="w-3 h-3 rounded-full border-2 border-primary" />
                </div>
                <div>
                    <p className="font-semibold">{route?.from}</p>
                    <p className="font-semibold">{route?.to}</p>
                </div>
            </div>
          </div>

          <div className="flex flex-col items-end justify-between">
            <div className="flex gap-2">
            {schedule.amenities.includes("AC") && <Badge variant="outline">AC</Badge>}
            <span className="text-xl font-bold text-primary">
              Rs. {schedule.price.toLocaleString()}
            </span>
            </div>
            <Button asChild size="sm" onClick={onBookNow}>
              <Link href={`/booking/${schedule.id}`}>Book Now</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
