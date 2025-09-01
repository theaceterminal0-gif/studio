
"use client";

import { useState, useEffect } from "react";
import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { SeatMap } from "@/components/seat-map";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { getDoc, doc, getDocs, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Schedule, Route } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";

type EnrichedSchedule = Schedule & {
    bookedSeats?: string[];
}

export default function BookingPage() {
  const params = useParams<{ scheduleId: string }>();
  const [schedule, setSchedule] = useState<EnrichedSchedule | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [loading, setLoading] = useState(true);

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
          const scheduleData = { id: scheduleSnap.id, ...scheduleSnap.data() } as EnrichedSchedule;
          scheduleData.bookedSeats = bookedSeatsSnap.docs.map(d => d.data().seatId);
          setSchedule(scheduleData);

          const routeDocRef = doc(db, "routes", scheduleData.routeId);
          const routeSnap = await getDoc(routeDocRef);
          if (routeSnap.exists()) {
            setRoute({ id: routeSnap.id, ...routeSnap.data() } as Route);
          }

        } else {
          notFound();
        }
        setLoading(false);
      };
      fetchSchedule();
    }
  }, [params.scheduleId]);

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

  return (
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
            <SeatMap schedule={schedule} bookedSeats={schedule.bookedSeats || []} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
