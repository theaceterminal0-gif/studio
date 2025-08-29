import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Mail, Phone, Ticket, Wallet } from "lucide-react";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { createBookingRequest } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from "next/image";

type PaymentPageProps = {
  params: { scheduleId: string };
  searchParams: { seats?: string };
};

export default function PaymentPage({ params, searchParams }: PaymentPageProps) {
  const schedule = allSchedules.find((s) => s.id === params.scheduleId);
  const preferredSeats = searchParams.seats?.split(",") || [];

  if (!schedule || preferredSeats.length === 0) {
    notFound();
  }

  const route = allRoutes.find((r) => r.id === schedule.routeId);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <Button variant="ghost" asChild className="mb-4">
          <Link href={`/booking/${params.scheduleId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Seat Selection
          </Link>
        </Button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Passenger Details</CardTitle>
                <CardDescription>Enter your information to proceed.</CardDescription>
              </CardHeader>
              <CardContent>
                <form action={createBookingRequest}>
                  <input type="hidden" name="scheduleId" value={schedule.id} />
                  <input type="hidden" name="preferredSeats" value={preferredSeats.join(",")} />
                  <input type="hidden" name="date" value={new Date().toISOString().split("T")[0]} />

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="name" name="passengerName" placeholder="e.g. Jane Doe" required className="pl-9" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="phone" name="passengerPhone" type="tel" placeholder="e.g. 98xxxxxxxx" required className="pl-9" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                       <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input id="email" name="passengerEmail" type="email" placeholder="e.g. jane@example.com" required className="pl-9" />
                      </div>
                    </div>
                  </div>
                
                  <Separator className="my-6" />

                  <h3 className="text-lg font-semibold mb-4">Select Payment Method</h3>
                  <div className="flex gap-4 mb-6">
                    <Button variant="outline" className="flex-1 h-16 flex-col gap-2">
                        <Image data-ai-hint="payment processor logo" src="https://picsum.photos/32/32" alt="eSewa" width={24} height={24} />
                        eSewa
                    </Button>
                    <Button variant="outline" className="flex-1 h-16 flex-col gap-2">
                        <Image data-ai-hint="payment processor logo" src="https://picsum.photos/32/32" alt="Khalti" width={24} height={24} />
                        Khalti
                    </Button>
                     <Button variant="outline" className="flex-1 h-16 flex-col gap-2">
                        <Wallet className="h-6 w-6" />
                        Card
                    </Button>
                  </div>
                  
                  <Alert>
                    <Ticket className="h-4 w-4" />
                    <AlertTitle>Important!</AlertTitle>
                    <AlertDescription>
                      Payment confirms your booking request. Actual seat assignment will be confirmed by the operator within 15 minutes.
                    </AlertDescription>
                  </Alert>

                  <Button type="submit" className="w-full mt-6">
                    Pay Rs {schedule.price.toLocaleString()} & Request Booking
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="font-headline">Travel Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Bus Operator</p>
                  <p className="font-semibold">{schedule.operator.name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Route</p>
                  <p className="font-semibold">{route?.from} → {route?.to}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Departure</p>
                  <p className="font-semibold">{schedule.departure}, {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <Separator />
                <div>
                    <p className="text-sm text-muted-foreground mb-2">Seat Request</p>
                    <div className="flex flex-wrap gap-2">
                        {preferredSeats.map((seat) => (
                          <Badge key={seat} variant="default">{seat}</Badge>
                        ))}
                    </div>
                     <p className="text-xs text-muted-foreground mt-2">Subject to availability. Final seat will be confirmed by operator.</p>
                </div>
                <Separator />
                <div className="space-y-2">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Ticket Price</span>
                        <span>Rs {schedule.price.toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between font-bold text-lg">
                        <span>Total Amount</span>
                        <span>Rs {schedule.price.toLocaleString()}</span>
                    </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
