
"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { allSchedules, allRoutes } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

// Mock bookings for demonstration
const mockBookings = [
    { id: 'YS-123', passenger: 'Ramesh Thapa', routeId: 'KTM-PKR', scheduleId: 'S1', seats: ['A1', 'A2'], status: 'Confirmed', date: '2024-07-28' },
    { id: 'YS-124', passenger: 'Sita Sharma', routeId: 'PKR-KTM', scheduleId: 'S3', seats: ['B3'], status: 'Pending', date: '2024-07-29' },
    { id: 'YS-125', passenger: 'Hari Bahadur', routeId: 'KTM-CTR', scheduleId: 'S5', seats: ['C1'], status: 'Confirmed', date: '2024-07-28' },
];


export default function BookingsPage() {
  const [bookings, setBookings] = useState(mockBookings);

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
                  <TableHead>Date</TableHead>
                  <TableHead>Seats</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const route = allRoutes.find(r => r.id === booking.routeId);
                  return (
                    <TableRow key={booking.id}>
                        <TableCell className="font-medium">{booking.id}</TableCell>
                        <TableCell>{booking.passenger}</TableCell>
                        <TableCell>{route ? `${route.from} to ${route.to}` : 'N/A'}</TableCell>
                        <TableCell>{booking.date}</TableCell>
                        <TableCell>{booking.seats.join(', ')}</TableCell>
                        <TableCell>
                            <Badge variant={booking.status === 'Confirmed' ? 'default' : 'secondary'}>
                                {booking.status}
                            </Badge>
                        </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
  );
}
