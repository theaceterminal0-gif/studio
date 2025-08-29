import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, User, Mail, Phone, Ticket, Wallet, CreditCard } from "lucide-react";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { createBookingRequest } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
  const totalCost = preferredSeats.length * schedule.price;

  const route = allRoutes.find((r) => r.id === schedule.routeId);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-md">
         <div className="flex items-center mb-4">
            <Button variant="ghost" asChild className="mr-2">
             <Link href={`/booking/${params.scheduleId}?seats=${searchParams.seats}`}>
                <ArrowLeft className="h-5 w-5" />
            </Link>
            </Button>
            <h1 className="text-xl font-bold">Payment</h1>
        </div>

        <div className="space-y-6">
            <div className="flex gap-4">
                <div className="w-12 h-12 flex items-center justify-center rounded-lg border bg-card text-muted-foreground">
                    <p className="text-2xl">+</p>
                </div>
                <div className="relative w-64 h-40 rounded-xl bg-primary text-primary-foreground p-4 flex flex-col justify-between">
                    <p className="font-semibold">eSewa</p>
                    <div>
                        <p className="text-xl tracking-widest">Connect Wallet</p>
                        <p className="text-sm">Link your eSewa account</p>
                    </div>
                     <div className="absolute bottom-4 right-4 flex gap-2">
                        <p className="text-xs font-semibold">Fone Pay</p>
                        <p className="text-xs font-semibold">Khalti</p>
                    </div>
                </div>
                 <div className="relative w-64 h-40 rounded-xl bg-secondary text-secondary-foreground p-4 flex flex-col justify-between">
                    <p className="font-semibold">Mobile Banking</p>
                    <div>
                        <p className="text-xl tracking-widest">Via FonePay</p>
                        <p className="text-sm">Use your banking app</p>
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
