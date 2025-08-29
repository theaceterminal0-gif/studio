import Link from "next/link";
import { notFound } from "next/navigation";
import { TicketCheck, Check, Bus, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookingStatus } from "@/components/booking-status";
import { Separator } from "@/components/ui/separator";
import { allSchedules, allRoutes } from "@/lib/mock-data";

type ConfirmationPageProps = {
  params: { bookingId: string };
  searchParams: {
    scheduleId?: string;
    seats?: string;
    date?: string;
  }
};

export default function ConfirmationPage({ params, searchParams }: ConfirmationPageProps) {
  const { bookingId } = params;
  const { scheduleId, seats, date } = searchParams;
  
  const schedule = allSchedules.find(s => s.id === scheduleId);
  if (!schedule) notFound();

  const route = allRoutes.find(r => r.id === schedule.routeId);
  const preferredSeats = seats?.split(',') || [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-2xl text-center">
        <TicketCheck className="mx-auto h-16 w-16 text-green-500 mb-4" />
        <h1 className="text-3xl font-bold font-headline text-primary">Request Sent!</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Your booking request has been successfully submitted.
        </p>
      </div>

      <div className="mx-auto max-w-2xl mt-8">
        <Card>
          <CardHeader>
            <CardTitle>Booking Status</CardTitle>
            <CardDescription>
              We're waiting for the bus operator to confirm your seat.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BookingStatus />
            <Separator className="my-6" />
            <div className="space-y-4 text-sm">
                <h3 className="font-semibold text-base">Booking Details</h3>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Booking ID</span>
                    <span className="font-mono font-medium">{bookingId}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Route</span>
                    <span className="font-medium">{route?.from} → {route?.to}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Departure</span>
                    <span className="font-medium">{schedule.departure}, {date ? new Date(date).toLocaleDateString() : ''}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Preferred Seats</span>
                    <span className="font-medium">{preferredSeats.join(", ")}</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Amount Paid</span>
                    <span className="font-medium">Rs {schedule.price.toLocaleString()}</span>
                </div>
            </div>
            <div className="mt-6 bg-accent/20 p-4 rounded-lg text-center">
                <p className="text-sm">You will receive an SMS and an email once your seat is confirmed. If the operator doesn't respond within 15 minutes, your payment will be automatically refunded.</p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
            <Button asChild>
                <Link href="/">
                    <Bus className="mr-2 h-4 w-4" />
                    Book Another Ticket
                </Link>
            </Button>
        </div>
      </div>
    </div>
  );
}
