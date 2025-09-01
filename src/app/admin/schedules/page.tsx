
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { PlusCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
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
  DialogClose,
} from "@/components/ui/dialog";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { Schedule, Route, Operator, ScheduleWithDetails, Bus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSearch } from "@/hooks/use-search";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getSchedulesWithDetails, deleteSchedule, addSchedule, updateSchedule } from "@/services/schedules";
import { getRoutes } from "@/services/routes";
import { getAgencies } from "@/services/agencies";
import { getBuses } from "@/services/buses";
import { standardBusLayout } from "@/lib/mock-data";


const SeatLayoutView = ({ layout }: { layout: Schedule['seatLayout']}) => {
    let seatCounter = 0;
    if (!layout) {
        return <div>No layout available.</div>;
    }
    const gridLayout = Object.values(layout.layout);
    
    return (
        <div className="border rounded-lg p-2 bg-gray-50 dark:bg-gray-800">
             <div
              className="grid gap-1.5"
              style={{
                gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
              }}
            >
                {gridLayout.flat().map((seatType, index) => {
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

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleWithDetails[]>([]);
  const [allRoutes, setAllRoutes] = useState<Route[]>([]);
  const [allOperators, setAllOperators] = useState<Operator[]>([]);
  const [allBuses, setAllBuses] = useState<Bus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleWithDetails | null>(null);
  const [currentSchedule, setCurrentSchedule] = useState<Partial<ScheduleWithDetails> | null>(null);
  const [stops, setStops] = useState([{ name: '', time: '', price: '' }]);

  const [routeFilter, setRouteFilter] = useState<string>("all");
  const { searchQuery } = useSearch();
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [schedulesData, routesData, operatorsData, busesData] = await Promise.all([
        getSchedulesWithDetails(),
        getRoutes(),
        getAgencies(),
        getBuses(),
      ]);
      setSchedules(schedulesData);
      setAllRoutes(routesData);
      setAllOperators(operatorsData);
      setAllBuses(busesData);
    } catch (error) {
      console.error("Failed to fetch page data:", error);
      toast({ title: "Error", description: "Could not load data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const openDetailDialog = (schedule: ScheduleWithDetails) => {
    setSelectedSchedule(schedule);
    setIsDetailOpen(true);
  };
  
  const openFormDialog = (schedule: ScheduleWithDetails | null) => {
      if (schedule && schedule.stops) {
          setStops(schedule.stops.map(s => ({ name: s.name, time: s.time, price: String(s.price) })));
      } else {
          setStops([{ name: '', time: '', price: ''}]);
      }
      setCurrentSchedule(schedule);
      setIsFormOpen(true);
  }

  const handleDeleteSchedule = async (scheduleId: string) => {
      if (!confirm("Are you sure you want to delete this schedule?")) return;
      try {
          await deleteSchedule(scheduleId);
          toast({ title: "Success", description: "Schedule deleted successfully." });
          fetchData();
      } catch (error) {
          console.error("Failed to delete schedule:", error);
          toast({ title: "Error", description: "Could not delete schedule.", variant: "destructive" });
      }
  }

  const handleSaveSchedule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const routeId = formData.get('routeId') as string;
    const operatorId = formData.get('operatorId') as string;
    const busId = formData.get('busId') as string;
    const departure = formData.get('departure') as string;
    const arrival = formData.get('arrival') as string;
    const price = formData.get('price') as string;

    const scheduleStops = stops.map(stop => ({
      name: stop.name,
      time: stop.time,
      price: Number(stop.price),
    })).filter(stop => stop.name && stop.time && stop.price);

    if (!routeId || !operatorId || !busId || !departure || !arrival || !price) {
      toast({ title: "Validation Error", description: "All main fields are required.", variant: "destructive" });
      return;
    }
    
    setIsFormOpen(false);

    try {
      if (currentSchedule && currentSchedule.id) {
          const updatedScheduleData: Partial<Schedule> = {
              routeId,
              operatorId,
              busId,
              departure,
              arrival,
              price: Number(price),
              stops: scheduleStops,
          };
          await updateSchedule(currentSchedule.id, updatedScheduleData);
          toast({ title: "Success", description: "Schedule updated successfully." });
      } else {
          const newSchedule: Omit<Schedule, 'id'> = {
              routeId,
              operatorId,
              busId,
              departure,
              arrival,
              price: Number(price),
              duration: '8 hours', // placeholder
              amenities: ['AC', 'WiFi'], // placeholder
              seatLayout: standardBusLayout,
              stops: scheduleStops,
          };
          await addSchedule(newSchedule);
          toast({ title: "Success", description: "Schedule created successfully." });
      }
      fetchData();
    } catch (error) {
      console.error("Failed to save schedule:", error);
      toast({ title: "Error", description: "Could not save schedule.", variant: "destructive" });
    }
  }

  const handleStopChange = (index: number, field: 'name' | 'time' | 'price', value: string) => {
    const newStops = [...stops];
    newStops[index][field] = value;
    setStops(newStops);
  };

  const addStopField = () => {
    setStops([...stops, { name: '', time: '', price: '' }]);
  };

  const removeStopField = (index: number) => {
    const newStops = stops.filter((_, i) => i !== index);
    setStops(newStops);
  };

  const filteredByRoute = schedules.filter(schedule => {
      if (routeFilter === "all") return true;
      return schedule.route.id === routeFilter;
  });

  const filteredSchedules = filteredByRoute.filter(schedule => {
      const lowerCaseQuery = searchQuery.toLowerCase();
      return (
        schedule.bus.numberPlate.toLowerCase().includes(lowerCaseQuery) ||
        `${schedule.route.from} to ${schedule.route.to}`.toLowerCase().includes(lowerCaseQuery) ||
        schedule.operator.name.toLowerCase().includes(lowerCaseQuery)
      );
  })

  const totalSeats = selectedSchedule?.seatLayout ? Object.values(selectedSchedule.seatLayout.layout).flat().filter(s => s === 'seat').length : 0;

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Schedules</h1>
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
            <Button onClick={() => openFormDialog(null)}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Schedule
            </Button>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
             Array.from({ length: 3 }).map((_, i) => <Card key={i} className="h-72 animate-pulse bg-muted"></Card>)
          ) : filteredSchedules.map((schedule) => (
              <Card key={schedule.id} className="overflow-hidden group">
                <CardHeader className="p-0">
                   <div className="relative h-48 w-full">
                       <Image src={schedule.bus.photoUrl} alt={`Bus ${schedule.bus.numberPlate}`} fill style={{ objectFit: 'cover' }} data-ai-hint="bus side" />
                        <div className="absolute top-2 right-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                <Button size="icon" variant="secondary" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => openFormDialog(schedule)}>
                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => handleDeleteSchedule(schedule.id)} className="text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                   </div>
                </CardHeader>
                <CardContent className="p-4">
                   <Badge variant="secondary" className="mb-2">{schedule.bus.numberPlate}</Badge>
                   <h3 className="font-bold text-lg">{schedule.route.from} to {schedule.route.to}</h3>
                   <p className="text-sm text-muted-foreground">{schedule.operator.name}</p>
                   <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                       <time dateTime={schedule.departure}>{schedule.departure}</time> - <time dateTime={schedule.arrival}>{schedule.arrival}</time>
                   </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                    <Button onClick={() => openDetailDialog(schedule)} className="w-full">View Details</Button>
                </CardFooter>
              </Card>
            )
          )}
        </div>
        {filteredSchedules.length === 0 && !isLoading && (
            <div className="text-center py-16 text-muted-foreground col-span-full">
                <p>No schedules found for the selected route or search query.</p>
            </div>
        )}
      </div>

       <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        {selectedSchedule && (
            <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
                <DialogTitle>Schedule Details</DialogTitle>
                <DialogDescription>
                Viewing details for bus {selectedSchedule.bus.numberPlate} on route {selectedSchedule.route.from} to {selectedSchedule.route.to}.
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
                            <p className="font-semibold">{selectedSchedule.route.from} - {selectedSchedule.route.to}</p>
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
                     <Separator/>
                     <div>
                        <Label>Intermediate Stops</Label>
                        <div className="flex flex-col gap-2 mt-2">
                            {selectedSchedule.stops?.map((stop, index) => (
                                <div key={index} className="flex justify-between items-center text-sm">
                                    <span>{stop.name}</span>
                                    <span className="text-muted-foreground">{stop.time}</span>
                                    <span className="font-semibold">Rs. {stop.price}</span>
                                </div>
                            ))}
                            {(!selectedSchedule.stops || selectedSchedule.stops.length === 0) && <p className="text-sm text-muted-foreground">No intermediate stops for this schedule.</p>}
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
                <Button type="button" variant="outline" onClick={() => { setIsDetailOpen(false); openFormDialog(selectedSchedule); }}><Pencil className="mr-2 h-4 w-4"/>Edit</Button>
            </DialogFooter>
            </DialogContent>
        )}
       </Dialog>
       
       <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
                <DialogTitle>{currentSchedule?.id ? "Edit Schedule" : "Add New Schedule"}</DialogTitle>
                <DialogDescription>
                    {currentSchedule?.id ? "Update schedule details." : "Create a new bus schedule."}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSaveSchedule} className="space-y-4 max-h-[80vh] overflow-y-auto p-1">
                <div>
                    <Label htmlFor="routeId">Route</Label>
                    <Select name="routeId" defaultValue={currentSchedule?.routeId}>
                        <SelectTrigger><SelectValue placeholder="Select a route" /></SelectTrigger>
                        <SelectContent>
                            {allRoutes.map(r => <SelectItem key={r.id} value={r.id}>{r.from} to {r.to}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="operatorId">Agency</Label>
                        <Select name="operatorId" defaultValue={currentSchedule?.operatorId}>
                            <SelectTrigger><SelectValue placeholder="Select an agency" /></SelectTrigger>
                            <SelectContent>
                            {allOperators.map(op => <SelectItem key={op.id} value={op.id}>{op.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                         <Label htmlFor="busId">Bus</Label>
                        <Select name="busId" defaultValue={currentSchedule?.busId}>
                            <SelectTrigger><SelectValue placeholder="Select a bus" /></SelectTrigger>
                            <SelectContent>
                            {allBuses.map(b => <SelectItem key={b.id} value={b.id}>{b.numberPlate}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="departure">Departure Time</Label>
                        <Input id="departure" name="departure" type="time" defaultValue={currentSchedule?.departure || ''} required />
                    </div>
                    <div>
                        <Label htmlFor="arrival">Arrival Time</Label>
                        <Input id="arrival" name="arrival" type="time" defaultValue={currentSchedule?.arrival || ''} required />
                    </div>
                </div>
                 <div>
                    <Label htmlFor="price">Full Route Price (Rs.)</Label>
                    <Input id="price" name="price" type="number" defaultValue={currentSchedule?.price || ''} required placeholder="e.g. 1500" />
                </div>
                <Separator/>
                <div>
                    <h4 className="font-semibold mb-2">Intermediate Stops & Fares</h4>
                    <div className="space-y-2">
                        {stops.map((stop, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <Input
                            placeholder={`Stop ${index + 1} Name`}
                            value={stop.name}
                            onChange={(e) => handleStopChange(index, 'name', e.target.value)}
                            />
                            <Input
                            type="time"
                            value={stop.time}
                            onChange={(e) => handleStopChange(index, 'time', e.target.value)}
                            />
                            <Input
                            type="number"
                            placeholder="Fare"
                            value={stop.price}
                            onChange={(e) => handleStopChange(index, 'price', e.target.value)}
                            />
                            <Button type="button" variant="destructive" size="icon" onClick={() => removeStopField(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                        ))}
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={addStopField} className="mt-2">
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Stop
                    </Button>
                </div>
                <DialogFooter className="mt-4 pt-4 border-t">
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">{currentSchedule?.id ? "Save Changes" : "Create Schedule"}</Button>
                </DialogFooter>
            </form>
        </DialogContent>
       </Dialog>
    </>
  );
}
