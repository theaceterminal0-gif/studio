import Link from "next/link";
import {
  Clock,
  Wind,
  Wifi,
  GlassWater,
  BatteryCharging,
  Luggage,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { Schedule, Amenity } from "@/lib/types";
import { allRoutes } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

const amenityIcons: Record<Amenity, React.ReactNode> = {
  AC: <Wind className="h-4 w-4" />,
  WiFi: <Wifi className="h-4 w-4" />,
  "Water Bottle": <GlassWater className="h-4 w-4" />,
  "Charging Port": <BatteryCharging className="h-4 w-4" />,
  Luggage: <Luggage className="h-4 w-4" />,
};

type BusCardProps = {
  schedule: Schedule;
};

export function BusCard({ schedule }: BusCardProps) {
  const route = allRoutes.find((r) => r.id === schedule.routeId);

  return (
    <Card className="overflow-hidden shadow-md transition-shadow hover:shadow-xl">
      <CardHeader className="bg-muted/30 p-4">
        <CardTitle className="text-lg font-headline">
          {schedule.operator.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-center">
          <div className="flex flex-col">
            <span className="font-semibold text-lg">
              {schedule.departure}
            </span>
            <span className="text-sm text-muted-foreground">{route?.from}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{schedule.duration}</span>
          </div>

          <div className="flex flex-col">
            <span className="font-semibold text-lg">{schedule.arrival}</span>
            <span className="text-sm text-muted-foreground">{route?.to}</span>
          </div>

          <div className="flex flex-col items-start md:items-end">
            <span className="text-xl font-bold text-primary">
              Rs {schedule.price.toLocaleString()}
            </span>
            <span className="text-xs text-muted-foreground">per person</span>
          </div>
        </div>
        <Separator className="my-4" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Amenities:</span>
            <div className="flex gap-2">
              {schedule.amenities.map((amenity) => (
                <Badge key={amenity} variant="outline" className="flex items-center gap-1.5 p-1.5 pr-2.5">
                  {amenityIcons[amenity]}
                  <span className="text-xs">{amenity}</span>
                </Badge>
              ))}
            </div>
          </div>
          <Button asChild>
            <Link href={`/booking/${schedule.id}`}>Request Booking</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
