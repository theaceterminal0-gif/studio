
"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BookingWithDetails } from "@/lib/types";
import { useSearch } from "@/hooks/use-search";
import { getBookingsWithDetails } from "@/services/bookings";
import { useToast } from "@/hooks/use-toast";

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { searchQuery } = useSearch();
  const { toast } = useToast();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const fetchedBookings = await getBookingsWithDetails();
      setBookings(fetchedBookings);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      toast({
        title: "Error",
        description: "Could not fetch bookings from the database.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }

  const filteredBookings = bookings.filter(booking => {
    const lowerCaseQuery = searchQuery.toLowerCase();

    return (
        booking.passenger.toLowerCase().includes(lowerCaseQuery) ||
        (booking.route && `${booking.route.from} to ${booking.route.to}`.toLowerCase().includes(lowerCaseQuery)) ||
        (booking.schedule && booking.schedule.bus.numberPlate.toLowerCase().includes(lowerCaseQuery))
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
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center">Loading bookings...</TableCell></TableRow>
                ) : filteredBookings.map((booking) => {
                  return (
                    <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.id}</TableCell>
                        <TableCell>{booking.passenger}</TableCell>
                        <TableCell>{booking.route ? `${booking.route.from} to ${booking.route.to}` : 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{booking.schedule?.bus.numberPlate || 'N/A'}</Badge>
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
            {filteredBookings.length === 0 && !isLoading && (
              <div className="text-center p-4 text-muted-foreground">
                No bookings found matching your search.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
  );
}
