
import { SearchForm } from "@/components/search-form";
import { BusCard } from "@/components/bus-card";
import { getSchedulesWithDetails } from "@/services/schedules";
import { getRoutes } from "@/services/routes";
import type { ScheduleWithDetails } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketPercent, Ticket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type HomeProps = {
  searchParams: {
    from?: string;
    to?: string;
    date?: string;
  };
};

export default async function Home({ searchParams }: HomeProps) {
  const { from, to, date } = searchParams;
  const allRoutes = await getRoutes();
  const allSchedules = await getSchedulesWithDetails();

  const hasSearchParams = from || to || date;

  const searchResults: ScheduleWithDetails[] = hasSearchParams
    ? allSchedules.filter((schedule) => {
        const fromMatch = from ? schedule.route.from === from : true;
        const toMatch = to ? schedule.route.to === to : true;
        // Date matching logic would be here in a real app
        const dateMatch = date ? true : true;

        return fromMatch && toMatch && dateMatch;
      })
    : [];

  return (
    <main>
      <div className="bg-primary">
        <div className="container mx-auto px-4 pt-4 pb-8">
          <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold text-primary-foreground">
              Search Bus
              </h1>
              <Button variant="ghost" size="icon" asChild>
                  <Link href="/my-bookings">
                      <Ticket className="h-6 w-6 text-primary-foreground" />
                  </Link>
              </Button>
          </div>
          <SearchForm routes={allRoutes} />
        </div>
      </div>
      <div className="bg-background rounded-t-3xl -mt-4">
        <div className="container mx-auto px-4 py-8">
          {hasSearchParams ? (
            <div className="mt-2">
              {searchResults.length > 0 ? (
                <div className="grid gap-4">
                  {searchResults.map((schedule) => (
                    <BusCard key={schedule.id} schedule={schedule} />
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-center text-muted-foreground bg-card p-8 rounded-lg">
                  No buses found for the selected route. Please try a different
                  search.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-2 space-y-6">
              <Card className="bg-accent/20 border-accent">
                <CardHeader className="flex flex-row items-center gap-4">
                  <TicketPercent className="h-8 w-8 text-accent" />
                  <div>
                    <CardTitle className="text-accent">
                      Exclusive Offer!
                    </CardTitle>
                    <p className="text-sm">
                      Get 10% off on your next booking.
                    </p>
                  </div>
                </CardHeader>
              </Card>
              <div className="relative h-48 w-full rounded-lg overflow-hidden">
                <Image
                  src="https://picsum.photos/600/300"
                  alt="Advertisement"
                  fill
                  style={{ objectFit: 'cover' }}
                  data-ai-hint="bus travel"
                />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <h3 className="text-white text-2xl font-bold">Travel with Comfort & Style</h3>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
