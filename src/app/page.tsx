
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
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function Home({ searchParams }: { searchParams: { from?: string, to?: string, date?: string }}) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [searchResults, setSearchResults] = useState<ScheduleWithDetails[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isResultsOpen, setIsResultsOpen] = useState(false);
  const [bookingMode, setBookingMode] = useState<'choose' | 'quick'>('choose');

  React.useEffect(() => {
    getRoutes().then(setRoutes);
  }, []);

  const handleSearch = async ({ from, to, date, mode }: SearchData) => {
    if (!from || !to || !date || !mode) return;
    setIsSearching(true);
    setBookingMode(mode);
    
    // Find the route ID for the selected from/to combination
    const routesQuery = query(collection(db, "routes"), where("from", "==", from), where("to", "==", to));
    const routesSnapshot = await getDocs(routesQuery);

    if (routesSnapshot.empty) {
      setSearchResults([]);
      setIsSearching(false);
      setIsResultsOpen(true);
      return;
    }
    const routeId = routesSnapshot.docs[0].id;
    
    const allSchedules = await getSchedulesWithDetails();
    
    const filteredSchedules = allSchedules.filter((schedule) => schedule.routeId === routeId);

    setSearchResults(filteredSchedules);
    setIsSearching(false);
    setIsResultsOpen(true);
  };

  return (
    <main className="bg-primary flex-grow pb-20 md:pb-0">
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
              {bookingMode === 'choose' 
                ? "Select a bus to proceed with your booking."
                : "Select buses to send a quick booking request."
              }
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
