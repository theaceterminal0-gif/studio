"use client";

import { useState } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { createBookingRequest } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

const EsewaLogo = () => (
  <svg
    width="40"
    height="40"
    viewBox="0 0 256 256"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M211.373 50.1387V49.9941H211.228V20.7363H45.0596V49.9941H44.915V50.1387H20.7363V235.264H235.551V50.1387H211.373ZM128.144 213.914C93.7011 213.914 65.8085 186.021 65.8085 151.578C65.8085 117.135 93.7011 89.2421 128.144 89.2421C145.711 89.2421 161.428 96.5361 172.484 107.881L153.288 127.077C146.993 120.781 138.102 116.892 128.144 116.892C108.659 116.892 93.4589 132.092 93.4589 151.578C93.4589 171.064 108.659 186.264 128.144 186.264C143.967 186.264 154.432 178.681 159.208 170.81H128.144V151.578H185.34C185.912 155.011 186.264 158.9 186.264 163.098C186.264 191.48 165.749 213.914 128.144 213.914Z"
      fill="#4AAE2A"
    />
  </svg>
);

const MobileBankingIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="40"
    height="40"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 18a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <circle cx="12" cy="10" r="2" />
    <line x1="12" y1="12" x2="12" y2="16" />
  </svg>
);

type PaymentPageProps = {};

export default function PaymentPage({}: PaymentPageProps) {
  const params = useParams<{ scheduleId: string }>();
  const searchParams = useSearchParams();
  const [selectedPayment, setSelectedPayment] = useState("esewa");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const schedule = allSchedules.find((s) => s.id === params.scheduleId);
  const preferredSeats = searchParams.get("seats")?.split(",") || [];

  if (!schedule || preferredSeats.length === 0) {
    notFound();
  }
  const totalCost = preferredSeats.length * schedule.price;

  const route = allRoutes.find((r) => r.id === schedule.routeId);
  const seatsParam = searchParams.get("seats");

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
          <div className="grid grid-cols-1 gap-4">
            <div
              onClick={() => setSelectedPayment("esewa")}
              className={cn(
                "relative w-full rounded-xl p-4 flex items-center gap-4 cursor-pointer border-2 transition-all",
                selectedPayment === "esewa"
                  ? "border-green-500 bg-green-500/10"
                  : "border-border bg-card"
              )}
            >
              {selectedPayment === "esewa" && (
                <CheckCircle2 className="h-5 w-5 text-green-500 absolute top-3 right-3" />
              )}
              <div className="flex-shrink-0">
                <EsewaLogo />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-card-foreground">eSewa</p>
                <p className="text-sm text-muted-foreground">
                  Pay with your eSewa wallet
                </p>
              </div>
            </div>
            <div
              onClick={() => setSelectedPayment("mobile_banking")}
              className={cn(
                "relative w-full rounded-xl p-4 flex items-center gap-4 cursor-pointer border-2 transition-all",
                selectedPayment === "mobile_banking"
                  ? "border-red-500 bg-red-500/10"
                  : "border-border bg-card"
              )}
            >
              {selectedPayment === "mobile_banking" && (
                <CheckCircle2 className="h-5 w-5 text-red-500 absolute top-3 right-3" />
              )}
              <div className="flex-shrink-0 text-red-500">
                <MobileBankingIcon />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-card-foreground">
                  Mobile Banking
                </p>
                <p className="text-sm text-muted-foreground">
                  Use your banking app via FonePay
                </p>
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
                  <p className="font-semibold">
                    ₹ {schedule.price.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Price</p>
                  <p className="font-semibold">
                    ₹ {totalCost.toLocaleString()}
                  </p>
                </div>
              </div>

              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full mt-4 h-12">Pay Now</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Passenger Details</DialogTitle>
                  </DialogHeader>
                  <form action={createBookingRequest}>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="passengerName">Full Name</Label>
                        <Input
                          id="passengerName"
                          name="passengerName"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="passengerAge">Age</Label>
                        <Input
                          id="passengerAge"
                          name="passengerAge"
                          type="number"
                          placeholder="Enter your age"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <RadioGroup
                          name="passengerGender"
                          defaultValue="male"
                          className="flex gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="male" id="male" />
                            <Label htmlFor="male">Male</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="female" id="female" />
                            <Label htmlFor="female">Female</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="other" id="other" />
                            <Label htmlFor="other">Other</Label>
                          </div>
                        </RadioGroup>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="passengerPhone">Phone Number</Label>
                        <Input
                          id="passengerPhone"
                          name="passengerPhone"
                          placeholder="Enter your phone number"
                          required
                        />
                      </div>
                    </div>
                    <input
                      type="hidden"
                      name="scheduleId"
                      value={schedule.id}
                    />
                    <input
                      type="hidden"
                      name="preferredSeats"
                      value={preferredSeats.join(",")}
                    />
                    <input
                      type="hidden"
                      name="date"
                      value={new Date().toISOString().split("T")[0]}
                    />
                     <input
                      type="hidden"
                      name="passengerEmail"
                      value="john.doe@example.com"
                    />

                    <DialogFooter className="mt-6">
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Cancel
                        </Button>
                      </DialogClose>
                      <Button type="submit">Confirm Booking</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
