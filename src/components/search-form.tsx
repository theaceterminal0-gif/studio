
"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ArrowRightLeft, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card, CardContent } from "@/components/ui/card";
import type { Route } from "@/lib/types";
import { Combobox } from "@/components/ui/combobox";

export type SearchData = {
    from?: string;
    to?: string;
    date?: Date;
    mode?: 'choose' | 'quick';
}

type SearchFormProps = {
    routes: Route[];
    onSearch: (data: SearchData) => void;
    isSearching: boolean;
}

export function SearchForm({ routes, onSearch, isSearching }: SearchFormProps) {
  const searchParams = useSearchParams();

  const [from, setFrom] = React.useState<string | undefined>(searchParams.get('from') || routes[0]?.from);
  const [to, setTo] = React.useState<string | undefined>(searchParams.get('to') || routes[0]?.to);
  const [date, setDate] = React.useState<Date | undefined>(searchParams.get('date') ? new Date(searchParams.get('date')!) : new Date());

  const uniqueLocations = Array.from(
    new Set(routes.flatMap((r) => [r.from, r.to]))
  ).sort();

  const locationOptions = uniqueLocations.map(location => ({ value: location, label: location }));

  const handleSwap = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };
  
  React.useEffect(() => {
    if (routes.length > 0 && !from && !to) {
        setFrom(routes[0].from);
        setTo(routes[0].to);
    }
  }, [routes, from, to]);

  const areOptionsSelected = from && to && date;

  return (
    <Card className="shadow-lg">
      <CardContent className="p-4">
        <div
          className="grid grid-cols-1 gap-4"
        >
          <div className="relative">
            <div className="space-y-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">From</label>
                <Combobox
                    options={locationOptions}
                    value={from}
                    onChange={setFrom}
                    placeholder="Select origin"
                />
              </div>
              <div className="border-t border-border" />
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">To</label>
                 <Combobox
                    options={locationOptions}
                    value={to}
                    onChange={setTo}
                    placeholder="Select destination"
                />
              </div>
            </div>
            <div className="absolute top-1/2 -translate-y-1/2 right-2">
              <Button variant="ghost" size="icon" type="button" onClick={handleSwap}>
                <ArrowRightLeft className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
             <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal h-auto flex flex-col items-start p-2 bg-card border-0",
                    !date && "text-muted-foreground"
                  )}
                >
                  <span className="text-xs text-muted-foreground">Departure Date</span>
                  {date ? format(date, "d-MMM-yyyy") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                />
              </PopoverContent>
            </Popover>
             <div className="flex gap-1">
                <Button variant="outline" className="flex-1 bg-card border-0 text-muted-foreground" type="button" onClick={() => setDate(new Date())}>Today</Button>
                <Button variant="outline" className="flex-1 bg-card border-0 text-muted-foreground" type="button" onClick={() => setDate(new Date(new Date().setDate(new Date().getDate() + 1)))}>Tomorrow</Button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <Button 
                onClick={() => onSearch({ from, to, date, mode: 'choose' })} 
                className="w-full h-12 text-lg" 
                variant="secondary"
                disabled={isSearching || !areOptionsSelected}>
                {isSearching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Choose My Seat
            </Button>
            <Button 
                onClick={() => onSearch({ from, to, date, mode: 'quick' })} 
                className="w-full h-12 text-lg" 
                disabled={isSearching || !areOptionsSelected}>
                {isSearching && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Quick Booking
            </Button>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
