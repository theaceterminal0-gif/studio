import { SearchForm } from "@/components/search-form";
import { BusCard } from "@/components/bus-card";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import type { Schedule } from "@/lib/types";

type HomeProps = {
  searchParams: {
    from?: string;
    to?: string;
    date?: string;
  };
};

export default function Home({ searchParams }: HomeProps) {
  const { from, to, date } = searchParams;

  const searchResults: Schedule[] = allSchedules.filter((schedule) => {
    const route = allRoutes.find((r) => r.id === schedule.routeId);
    if (!route) return false;

    const fromMatch = from ? route.from === from : true;
    const toMatch = to ? route.to === to : true;
    // Date matching logic would be here in a real app
    const dateMatch = date ? true : true;

    // Show all if no search params
    if (!from && !to && !date) return true;
    
    return fromMatch && toMatch && dateMatch;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-center text-4xl font-bold font-headline text-primary">
          Yatra Suraksha
        </h1>
        <p className="mb-8 text-center text-lg text-muted-foreground">
          Your reliable partner for bus travel in Nepal.
        </p>

        <SearchForm />

        <div className="mt-12">
          <h2 className="text-2xl font-bold font-headline">
            {from && to ? `Available Buses: ${from} to ${to}` : "Popular Routes"}
          </h2>
          {searchResults.length > 0 ? (
            <div className="mt-6 grid gap-6">
              {searchResults.map((schedule) => (
                <BusCard key={schedule.id} schedule={schedule} />
              ))}
            </div>
          ) : (
            <p className="mt-6 text-center text-muted-foreground bg-card p-8 rounded-lg">
              No buses found for the selected route. Please try a different search.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
