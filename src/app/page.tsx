
import { SearchForm } from "@/components/search-form";
import { BusCard } from "@/components/bus-card";
import { getSchedulesWithDetails } from "@/services/schedules";
import { getRoutes } from "@/services/routes";
import type { ScheduleWithDetails } from "@/lib/types";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketPercent } from "lucide-react";
import Image from "next/image";
import { MainHeader } from "@/components/layout/main-header";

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
  let allSchedules: ScheduleWithDetails[] = [];

  // Prevent fetch if no search params to improve initial load
  if (from || to || date) {
    allSchedules = await getSchedulesWithDetails();
  }
  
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
          <MainHeader />
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground mt-4">
            Namaste! Where to today?
          </h1>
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
                  src="https://picsum.photos/800/400"
                  alt="Scenic bus journey in Nepal"
                  fill
                  style={{ objectFit: 'cover' }}
                  data-ai-hint="himalayas nepal"
                />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <h3 className="text-white text-2xl font-bold text-center p-4">Your Adventure in Nepal Awaits</h3>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
