
"use client";

import { useState } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { allSchedules, allRoutes, allBookings } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>(allBookings);
  const { searchQuery } = useSearch();

  const filteredBookings = bookings.filter(booking => {
    const route = allRoutes.find(r => r.id === booking.routeId);
    const schedule = allSchedules.find(s => s.id === booking.scheduleId);
    const lowerCaseQuery = searchQuery.toLowerCase();

    return (
        booking.passenger.toLowerCase().includes(lowerCaseQuery) ||
        (route && `${route.from} to ${route.to}`.toLowerCase().includes(lowerCaseQuery)) ||
        (schedule && schedule.bus.numberPlate.toLowerCase().includes(lowerCaseQuery))
    );
  });

  return (
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-muted-foreground">View and manage all ticket bookings.</p>
        </div>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Passenger</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Bus Plate</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => {
                  const route = allRoutes.find(r => r.id === booking.routeId);
                  const schedule = allSchedules.find(s => s.id === booking.scheduleId);
                  return (
                    <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.id}</TableCell>
                        <TableCell>{booking.passenger}</TableCell>
                        <TableCell>{route ? `${route.from} to ${route.to}` : 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{schedule?.bus.numberPlate}</Badge>
                        </TableCell>
                        <TableCell>{booking.date}</TableCell>
                        <TableCell>{booking.seats.join(', ')}</TableCell>
                        <TableCell>
                            <Badge variant={booking.status === 'Confirmed' ? 'default' : (booking.status === 'Pending' ? 'secondary' : 'destructive')}>
                                {booking.status}
                            </Badge>
                        </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            {filteredBookings.length === 0 && (
              <div className="text-center p-4 text-muted-foreground">
                No bookings found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
}
