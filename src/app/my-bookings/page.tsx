
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookingDetails } from '@/lib/types';
import { allRoutes, allSchedules } from '@/lib/mock-data';

export default function MyBookingsPage() {
    const [bookings, setBookings] = useState<BookingDetails[]>([]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedBookingsRaw = localStorage.getItem('myBookings');
            const storedBookings = storedBookingsRaw ? JSON.parse(storedBookingsRaw) : [];
            setBookings(storedBookings);
        }
    }, []);

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex items-center mb-4">
                <Button variant="ghost" asChild className="mr-2">
                <Link href="/">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                </Button>
                <h1 className="text-xl font-bold">My Bookings</h1>
            </div>

            {bookings.length > 0 ? (
                <div className="space-y-4">
                    {bookings.map((booking) => {
                        const route = allRoutes.find(r => r.id === booking.schedule.routeId);
                        const schedule = allSchedules.find(s => s.id === booking.schedule.id);
                        if (!route || !schedule) return null;

                        const searchParams = new URLSearchParams({
                            scheduleId: schedule.id,
                            seats: booking.preferredSeats.join(','),
                            date: booking.date,
                            passengerName: booking.passengerName,
                            passengerAge: booking.passengerAge,
                            passengerGender: booking.passengerGender,
                        });

                        return (
                        <Link key={booking.bookingId} href={`/confirmation/${booking.bookingId}?${searchParams.toString()}`} legacyBehavior>
                            <a className="block">
                                <Card className="hover:bg-muted/50 transition-colors">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-primary">
                                            <Ticket className="h-6 w-6"/>
                                            {route.from} to {route.to}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                                        <p><strong>Departure:</strong> {schedule.departure}</p>
                                        <p><strong>Seats:</strong> {booking.preferredSeats.join(', ')}</p>
                                        <p><strong>Booking ID:</strong> {booking.bookingId}</p>
                                    </CardContent>
                                </Card>
                            </a>
                        </Link>
                    )})}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-muted-foreground">You have no saved bookings.</p>
                    <Button asChild className="mt-4">
                        <Link href="/">Book a ticket now</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
