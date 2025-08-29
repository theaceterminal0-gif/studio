
"use client";

import { useState } from "react";
import Image from "next/image";
import { PlusCircle, MoreHorizontal, Pencil, Trash2, Bus, Route as RouteIcon, Clock, Users, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { allSchedules as initialSchedules, allRoutes } from "@/lib/mock-data";
import type { Schedule } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSearch } from "@/hooks/use-search";


const SeatLayoutView = ({ layout }: { layout: Schedule['seatLayout']}) => {
    let seatCounter = 0;
    return (
        <div className="border rounded-lg p-2 bg-gray-50 dark:bg-gray-800">
             <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
              }}
            >
                {layout.layout.flat().map((seatType, index) => {
                    if (seatType === 'seat') {
                        seatCounter++;
                        return <div key={index} className="w-6 h-6 bg-blue-200 text-blue-800 text-xs flex items-center justify-center rounded-sm">{seatCounter}</div>
                    }
                    if (seatType === 'driver') {
                        return <div key={index} className="w-6 h-6 bg-gray-400 text-white text-xs flex items-center justify-center rounded-sm">D</div>
                    }
                     if (seatType === 'door') {
                        return <div key={index} className="bg-gray-200 h-6"></div>
                    }
                    return <div key={index} className="w-6 h-6" />
                })}
            </div>
        </div>
    )
}

export default function BusesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>(initialSchedules);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [routeFilter, setRouteFilter] = useState<string>("all");
  const { searchQuery } = useSearch();

  const openDialog = (schedule: Schedule) => {
    setSelectedSchedule(schedule);
    setIsDialogOpen(true);
  };
  
  const filteredByRoute = schedules.filter(schedule => {
      if (routeFilter === "all") return true;
      return schedule.routeId === routeFilter;
  });

  const filteredSchedules = filteredByRoute.filter(schedule => {
      const route = allRoutes.find(r => r.id === schedule.routeId);
      const lowerCaseQuery = searchQuery.toLowerCase();
      
      return (
        schedule.bus.numberPlate.toLowerCase().includes(lowerCaseQuery) ||
        (route && `${route.from} to ${route.to}`.toLowerCase().includes(lowerCaseQuery)) ||
        schedule.operator.name.toLowerCase().includes(lowerCaseQuery)
      );
  })

  const route = selectedSchedule ? allRoutes.find(r => r.id === selectedSchedule.routeId) : null;
  const totalSeats = selectedSchedule?.seatLayout.layout.flat().filter(s => s === 'seat').length;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Buses & Schedules</h1>
            <p className="text-muted-foreground">Manage all bus schedules for your service.</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={routeFilter} onValueChange={setRouteFilter}>
                <SelectTrigger className="w-[250px]">
                    <SelectValue placeholder="Filter by route..." />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Routes</SelectItem>
                    {allRoutes.map(route => (
                        <SelectItem key={route.id} value={route.id}>{route.from} to {route.to}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Schedule
            </Button>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchedules.map((schedule) => {
            const route = allRoutes.find((r) => r.id === schedule.routeId);
            return (
              <Card key={schedule.id} className="overflow-hidden">
                <CardHeader className="p-0">
                   <div className="relative h-48 w-full">
                       <Image src={schedule.bus.photoUrl} alt={`Bus ${schedule.bus.numberPlate}`} fill style={{ objectFit: 'cover' }} data-ai-hint="bus side" />
                   </div>
                </CardHeader>
                <CardContent className="p-4">
                   <Badge variant="secondary" className="mb-2">{schedule.bus.numberPlate}</Badge>
                   <h3 className="font-bold text-lg">{route ? `${route.from} to ${route.to}`: 'N/A'}</h3>
                   <p className="text-sm text-muted-foreground">{schedule.operator.name}</p>
                   <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                       <Clock className="h-4 w-4"/>
                       <span>{schedule.departure} - {schedule.arrival}</span>
                   </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                    <Button onClick={() => openDialog(schedule)} className="w-full">View Details</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
        {filteredSchedules.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
                <p>No schedules found for the selected route or search query.</p>
            </div>
        )}
      </div>

       {selectedSchedule && (
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bus Details</DialogTitle>
            <DialogDescription>
              Viewing details for bus {selectedSchedule.bus.numberPlate} on route {route?.from} to {route?.to}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
                <div className="relative h-64 w-full rounded-lg overflow-hidden">
                    <Image src={selectedSchedule.bus.photoUrl} alt={`Bus ${selectedSchedule.bus.numberPlate}`} fill style={{ objectFit: 'cover' }} data-ai-hint="bus side" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label>Number Plate</Label>
                        <p className="font-semibold">{selectedSchedule.bus.numberPlate}</p>
                    </div>
                     <div>
                        <Label>Driver</Label>
                        <p className="font-semibold">{selectedSchedule.bus.driverName}</p>
                    </div>
                     <div>
                        <Label>Agency</Label>
                        <p className="font-semibold">{selectedSchedule.operator.name}</p>
                    </div>
                     <div>
                        <Label>Route</Label>
                        <p className="font-semibold">{route ? `${route.from} - ${route.to}`: 'N/A'}</p>
                    </div>
                </div>
                 <Separator/>
                 <div>
                    <Label>Amenities</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {selectedSchedule.amenities.map(amenity => (
                            <Badge key={amenity} variant="outline">{amenity}</Badge>
                        ))}
                    </div>
                 </div>
            </div>
            <div className="space-y-4">
                <div>
                    <Label>Seat Layout ({totalSeats} Seats)</Label>
                    <SeatLayoutView layout={selectedSchedule.seatLayout}/>
                </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">Close</Button>
            </DialogClose>
            <Button type="button" variant="outline"><Pencil className="mr-2 h-4 w-4"/>Edit</Button>
             <Button type="button" variant="destructive"><Trash2 className="mr-2 h-4 w-4"/>Delete</Button>
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
}
