
"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ArrowRightLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import type { Route } from "@/lib/types";

export function SearchForm({ routes }: { routes: Route[]}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [from, setFrom] = React.useState<string | undefined>(searchParams.get('from') || routes[0]?.from);
  const [to, setTo] = React.useState<string | undefined>(searchParams.get('to') || routes[0]?.to);
  const [date, setDate] = React.useState<Date | undefined>(searchParams.get('date') ? new Date(searchParams.get('date')!) : new Date());

  const uniqueLocations = Array.from(
    new Set(routes.flatMap((r) => [r.from, r.to]))
  ).sort();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to || !date) return;

    const params = new URLSearchParams();
    params.set("from", from);
    params.set("to", to);
    params.set("date", format(date, "yyyy-MM-dd"));
    router.push(`/?${params.toString()}`);
  };

  const handleSwap = () => {
    const temp = from;
    setFrom(to);
    setTo(temp);
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-4">
        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 gap-4"
        >
          <div className="relative">
            <div className="space-y-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">From</label>
                <Select value={from} onValueChange={setFrom}>
                  <SelectTrigger className="bg-card border-0">
                    <SelectValue placeholder="Select origin" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueLocations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="border-t border-border" />
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">To</label>
                 <Select value={to} onValueChange={setTo}>
                  <SelectTrigger className="bg-card border-0">
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueLocations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Button variant="outline" className="flex-1 bg-card border-0 text-muted-foreground" onClick={() => setDate(new Date())}>Today</Button>
                <Button variant="outline" className="flex-1 bg-card border-0 text-muted-foreground" onClick={() => setDate(new Date(new Date().setDate(new Date().getDate() + 1)))}>Tomorrow</Button>
            </div>
          </div>
          
          <Button type="submit" className="w-full h-12 text-lg">
            Search
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

