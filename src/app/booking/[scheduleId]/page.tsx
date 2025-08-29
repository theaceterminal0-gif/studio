import { notFound } from "next/navigation";
import Link from "next/link";
import { SeatMap } from "@/components/seat-map";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type BookingPageProps = {
  params: { scheduleId: string };
};

export default function BookingPage({ params }: BookingPageProps) {
  const schedule = allSchedules.find((s) => s.id === params.scheduleId);
  if (!schedule) {
    notFound();
  }
  const route = allRoutes.find((r) => r.id === schedule.routeId);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Search
          </Link>
        </Button>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Request Your Seat</CardTitle>
            <CardDescription>
              Bus: {schedule.operator.name} ({route?.from} to {route?.to})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SeatMap schedule={schedule} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
