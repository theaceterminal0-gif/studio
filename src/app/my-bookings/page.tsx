
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { BookingWithDetails, Route, Schedule } from '@/lib/types';
import { useAuth } from '@/components/auth-provider';
import { getDocs, collection, query, where, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

async function fetchUserBookings(userId: string): Promise<BookingWithDetails[]> {
    const bookingsRef = collection(db, "bookings");
    const q = query(bookingsRef, where("userId", "==", userId), where("status", "==", "Confirmed"));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return [];
    }

    const bookingsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BookingWithDetails));
    
    const scheduleIds = [...new Set(bookingsData.map(b => b.scheduleId))];
    const routeIds = [...new Set(bookingsData.map(b => b.routeId))];

    // Fetch all required documents in parallel
    const [schedulesSnapshot, routesSnapshot] = await Promise.all([
        scheduleIds.length > 0 ? getDocs(query(collection(db, 'schedules'), where('__name__', 'in', scheduleIds))) : Promise.resolve({ docs: [] }),
        routeIds.length > 0 ? getDocs(query(collection(db, 'routes'), where('__name__', 'in', routeIds))) : Promise.resolve({ docs: [] })
    ]);

    const schedulesMap = new Map(schedulesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Schedule]));
    const routesMap = new Map(routesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Route]));

    const populatedBookings = bookingsData.map(booking => ({
        ...booking,
        schedule: schedulesMap.get(booking.scheduleId),
        route: routesMap.get(booking.routeId),
    })).filter(b => b.schedule && b.route);

    return populatedBookings as BookingWithDetails[];
}


export default function MyBookingsPage() {
    const { user, loading: authLoading } = useAuth();
    const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchUserBookings(user.uid)
                .then(setBookings)
                .finally(() => setLoading(false));
        } else if (!authLoading) {
            setLoading(false);
        }
    }, [user, authLoading]);

    if (loading || authLoading) {
        return (
            <div className="container mx-auto px-4 py-8">
                 <div className="flex items-center mb-4">
                    <Skeleton className="h-10 w-10 mr-2 rounded-full" />
                    <Skeleton className="h-8 w-40" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        )
    }

    if (!user) {
        return (
             <div className="container mx-auto px-4 py-8 text-center">
                 <p className="text-muted-foreground">Please log in to view your bookings.</p>
                 <Button asChild className="mt-4">
                    <Link href="/login?redirect=/my-bookings">Login</Link>
                 </Button>
             </div>
        )
    }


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
                        if (!booking.route || !booking.schedule) return null;

                        const searchParams = new URLSearchParams({
                            scheduleId: booking.schedule.id,
                            seats: booking.seats.join(','),
                            date: booking.date,
                            passengerName: booking.passenger,
                            // These are no longer stored on the booking details from local storage
                            passengerAge: 'N/A',
                            passengerGender: 'N/A',
                        });

                        return (
                        <Link key={booking.id} href={`/confirmation/${booking.id}?${searchParams.toString()}`} className="block">
                            <Card className="hover:bg-muted/50 transition-colors">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-primary">
                                        <Ticket className="h-6 w-6"/>
                                        {booking.route.from} to {booking.route.to}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                                    <p><strong>Departure:</strong> {booking.schedule.departure}</p>
                                    <p><strong>Seats:</strong> {booking.seats.join(', ')}</p>
                                    <p><strong>Booking ID:</strong> {booking.id}</p>
                                </CardContent>
                            </Card>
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
