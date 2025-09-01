
"use client";

import React, { useState } from "react";
import { SearchForm, type SearchData } from "@/components/search-form";
import { BusCard } from "@/components/bus-card";
import { getSchedulesWithDetails } from "@/services/schedules";
import { getRoutes } from "@/services/routes";
import type { ScheduleWithDetails, Route } from "@/lib/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { MainHeader } from "@/components/layout/main-header";

export default function Home({ searchParams }: { searchParams: { from?: string, to?: string, date?: string }}) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [searchResults, setSearchResults] = useState<ScheduleWithDetails[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);

  React.useEffect(() => {
    getRoutes().then(setRoutes);
  }, []);

  const handleSearch = async ({ from, to, date }: SearchData) => {
    if (!from || !to || !date) return;
    setIsSearching(true);
    
    const allSchedules = await getSchedulesWithDetails();
    
    const filteredSchedules = allSchedules.filter((schedule) => {
      // Direct route match
      const directMatch = schedule.route.from === from && schedule.route.to === to;

      // Intermediate stops match
      const stops = schedule.stops ?? [];
      const fromIndex = stops.findIndex(stop => stop.name === from);
      const toIndex = stops.findIndex(stop => stop.name === to);
      const intermediateMatch = fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex;

      return directMatch || intermediateMatch;
    });

    setSearchResults(filteredSchedules);
    setIsSearching(false);
    setIsResultsOpen(true);
  };

  return (
    <main className="bg-primary flex-grow">
      <div className="container mx-auto px-4 pt-4 pb-8">
        <MainHeader />
        <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground mt-4">
          Namaste! Where to today?
        </h1>
        <SearchForm routes={routes} onSearch={handleSearch} isSearching={isSearching} />
      </div>
      
       <Sheet open={isResultsOpen} onOpenChange={setIsResultsOpen}>
        <SheetContent side="bottom" className="h-[70vh] rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Available Buses</SheetTitle>
            <SheetDescription>
              Select a bus to proceed with your booking.
            </SheetDescription>
          </SheetHeader>
          <div className="max-h-[calc(70vh-4rem)] overflow-y-auto p-1 mt-4">
             {searchResults.length > 0 ? (
                <div className="grid gap-4">
                  {searchResults.map((schedule) => (
                    <BusCard key={schedule.id} schedule={schedule} onBookNow={() => setIsResultsOpen(false)}/>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-center text-muted-foreground bg-card p-8 rounded-lg">
                  No buses found for the selected route. Please try a different
                  search.
                </p>
              )}
          </div>
        </SheetContent>
      </Sheet>
    </main>
  );
}
