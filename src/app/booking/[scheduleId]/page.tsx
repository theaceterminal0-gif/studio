

"use client";

import { useState, useEffect } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { SeatMap } from "@/components/seat-map";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { getDoc, doc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Schedule, Route, Bus, ScheduleWithDetails } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/auth-provider";
import { createBookingRequest } from "@/lib/actions";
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

type EnrichedSchedule = ScheduleWithDetails & {
    bookedSeats?: string[];
}

export default function BookingPage() {
  const params = useParams<{ scheduleId: string }>();
  const { user } = useAuth();
  const [schedule, setSchedule] = useState<EnrichedSchedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  useEffect(() => {
    if (params.scheduleId) {
      const fetchSchedule = async () => {
        setLoading(true);
        const scheduleDocRef = doc(db, "schedules", params.scheduleId);
        const bookedSeatsRef = collection(scheduleDocRef, "bookedSeats");

        const [scheduleSnap, bookedSeatsSnap] = await Promise.all([
            getDoc(scheduleDocRef),
            getDocs(bookedSeatsRef)
        ]);
        
        if (scheduleSnap.exists()) {
          const scheduleData = { id: scheduleSnap.id, ...scheduleSnap.data() } as Schedule;
          
          const [routeSnap, operatorSnap, busSnap] = await Promise.all([
            getDoc(doc(db, "routes", scheduleData.routeId)),
            getDoc(doc(db, "agencies", scheduleData.operatorId)),
            getDoc(doc(db, "buses", scheduleData.busId))
          ]);

          if (routeSnap.exists() && operatorSnap.exists() && busSnap.exists()) {
             const enrichedSchedule: EnrichedSchedule = {
               ...scheduleData,
               route: { id: routeSnap.id, ...routeSnap.data() } as Route,
               operator: { id: operatorSnap.id, ...operatorSnap.data() },
               bus: { id: busSnap.id, ...busSnap.data() } as Bus,
               bookedSeats: bookedSeatsSnap.docs.map(d => d.data().seatId),
             };
             setSchedule(enrichedSchedule);
          } else {
            notFound();
          }

        } else {
          notFound();
        }
        setLoading(false);
      };
      fetchSchedule();
    }
  }, [params.scheduleId]);
  
  const handleProceed = (seats: string[]) => {
      setSelectedSeats(seats);
      setIsFormOpen(true);
  }

  if (loading) {
      return (
          <div className="container mx-auto px-4 py-8">
              <div className="mx-auto max-w-md">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="w-full h-[500px]" />
              </div>
          </div>
      )
  }

  if (!schedule) {
    notFound();
  }

  const allUnavailableSeats = [
    ...(schedule.bookedSeats || []),
    ...(schedule.unavailableSeats || [])
  ];

  return (
    <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-md">
            <div className="flex items-center mb-4">
                <Button variant="ghost" asChild className="mr-2">
                <Link href="/">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                </Button>
                <h1 className="text-xl font-bold">Select Seat</h1>
            </div>
            <Card className="shadow-lg">
            <CardContent className="p-4">
                <SeatMap 
                  schedule={schedule} 
                  bookedSeats={allUnavailableSeats} 
                  womenOnlySeats={schedule.womenOnlySeats || []}
                  onProceed={handleProceed} 
                />
            </CardContent>
            </Card>
        </div>
        </div>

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
                        defaultValue={user?.displayName || ''}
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
                        defaultValue={user?.phoneNumber || ''}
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
                    value={selectedSeats.join(",")}
                />
                <input
                    type="hidden"
                    name="date"
                    value={new Date().toISOString().split("T")[0]}
                />
                    <input
                    type="hidden"
                    name="userId"
                    value={user?.uid || ""}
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
  );
}
