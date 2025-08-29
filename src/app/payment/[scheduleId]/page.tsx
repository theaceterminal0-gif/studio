"use client";

import { useState } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { createBookingRequest } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type PaymentPageProps = {};

export default function PaymentPage({}: PaymentPageProps) {
  const params = useParams<{ scheduleId: string }>();
  const searchParams = useSearchParams();
  const [selectedPayment, setSelectedPayment] = useState("esewa");
  const schedule = allSchedules.find((s) => s.id === params.scheduleId);
  const preferredSeats = searchParams.get("seats")?.split(",") || [];

  if (!schedule || preferredSeats.length === 0) {
    notFound();
  }
  const totalCost = preferredSeats.length * schedule.price;

  const route = allRoutes.find((r) => r.id === schedule.routeId);
  const seatsParam = searchParams.get('seats');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-md">
        <div className="flex items-center mb-4">
          <Button variant="ghost" asChild className="mr-2">
            <Link href={`/booking/${params.scheduleId}?seats=${seatsParam}`}>
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="text-xl font-bold">Payment</h1>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div
              onClick={() => setSelectedPayment("esewa")}
              className={cn(
                "relative w-full h-40 rounded-xl p-4 flex flex-col justify-between cursor-pointer border-2",
                selectedPayment === "esewa"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card"
              )}
            >
              <p className="font-semibold text-card-foreground">eSewa</p>
              <div>
                <p className="text-lg font-semibold tracking-widest text-card-foreground">
                  Pay with eSewa
                </p>
              </div>
              <div className="absolute bottom-4 right-4 flex gap-2">
                <p className="text-xs font-semibold text-muted-foreground">Fone Pay</p>
                <p className="text-xs font-semibold text-muted-foreground">Khalti</p>
              </div>
            </div>
            <div
              onClick={() => setSelectedPayment("mobile_banking")}
              className={cn(
                "relative w-full h-40 rounded-xl p-4 flex flex-col justify-between cursor-pointer border-2",
                selectedPayment === "mobile_banking"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card"
              )}
            >
              <p className="font-semibold text-card-foreground">Mobile Banking</p>
              <div>
                <p className="text-lg font-semibold tracking-widest text-card-foreground">
                  Via FonePay
                </p>
                <p className="text-sm text-muted-foreground">Use your banking app</p>
              </div>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Travel Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Passenger Name</p>
                  <p className="font-semibold">John Doe</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Number of Tickets</p>
                  <p className="font-semibold">{preferredSeats.length} Tickets</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Ticket Price</p>
                  <p className="font-semibold">₹ {schedule.price.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Price</p>
                  <p className="font-semibold">₹ {totalCost.toLocaleString()}</p>
                </div>
              </div>

              <form action={createBookingRequest}>
                <input type="hidden" name="scheduleId" value={schedule.id} />
                <input type="hidden" name="preferredSeats" value={preferredSeats.join(",")} />
                <input type="hidden" name="date" value={new Date().toISOString().split("T")[0]} />
                <input type="hidden" name="passengerName" value="John Doe" />
                <input type="hidden" name="passengerPhone" value="9800000000" />
                <input type="hidden" name="passengerEmail" value="john.doe@example.com" />
                <Button type="submit" className="w-full mt-4 h-12">
                  Pay Now
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
