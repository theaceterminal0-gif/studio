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
    <div className="bg-primary">
      <div className="container mx-auto px-4 pt-4 pb-8">
      <h1 className="mb-4 text-center text-2xl font-bold text-primary-foreground">
          Search Bus
        </h1>
        <SearchForm />
      </div>
      <div className="bg-background rounded-t-3xl">
        <div className="container mx-auto px-4 py-8">
          <div className="mt-2">
            {searchResults.length > 0 ? (
              <div className="grid gap-4">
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
    </div>
  );
}
