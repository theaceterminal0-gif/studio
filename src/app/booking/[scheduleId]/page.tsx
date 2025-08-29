"use client";

import { notFound, useParams } from "next/navigation";
import Link from "next/link";
import { SeatMap } from "@/components/seat-map";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type BookingPageProps = {};

export default function BookingPage({}: BookingPageProps) {
  const params = useParams<{ scheduleId: string }>();
  const schedule = allSchedules.find((s) => s.id === params.scheduleId);
  if (!schedule) {
    notFound();
  }
  const route = allRoutes.find((r) => r.id === schedule.routeId);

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
            <SeatMap schedule={schedule} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
