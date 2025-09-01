
"use client";

import { useState, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, XCircle, Loader2, Home } from 'lucide-react';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import type { Booking, Schedule, Route, Operator, Bus } from '@/lib/types';

type VerificationStatus = 'loading' | 'verified' | 'invalid';

type BookingInfo = Booking & {
    scheduleDetails?: Schedule & {
        routeDetails?: Route;
        operatorDetails?: Operator;
        busDetails?: Bus;
    };
};

export default function VerifyPage() {
    const params = useParams<{ bookingId: string }>();
    const [status, setStatus] = useState<VerificationStatus>('loading');
    const [bookingInfo, setBookingInfo] = useState<BookingInfo | null>(null);
    const [invalidReason, setInvalidReason] = useState<string>('');

    useEffect(() => {
        if (!params.bookingId) {
            setInvalidReason('No Booking ID provided.');
            setStatus('invalid');
            return;
        }

        const verifyBooking = async () => {
            const bookingDocRef = doc(db, 'bookings', params.bookingId);
            const bookingSnap = await getDoc(bookingDocRef);

            if (!bookingSnap.exists()) {
                setInvalidReason(`Booking with ID ${params.bookingId} not found.`);
                setStatus('invalid');
                return;
            }

            const bookingData = { id: bookingSnap.id, ...bookingSnap.data() } as Booking;
            
            if (bookingData.status !== 'Confirmed') {
                setInvalidReason(`This ticket is not confirmed. Its status is: ${bookingData.status}.`);
                setStatus('invalid');
                setBookingInfo(bookingData as BookingInfo);
                return;
            }

            // Fetch related details
            const scheduleSnap = await getDoc(doc(db, 'schedules', bookingData.scheduleId));
            if (!scheduleSnap.exists()) {
                setInvalidReason('Associated schedule not found.');
                setStatus('invalid');
                return;
            }
            const scheduleData = { id: scheduleSnap.id, ...scheduleSnap.data() } as Schedule;
            
            const routeSnap = await getDoc(doc(db, 'routes', scheduleData.routeId));
            const operatorSnap = await getDoc(doc(db, 'agencies', scheduleData.operatorId));
            const busSnap = await getDoc(doc(db, 'buses', scheduleData.busId));

            setBookingInfo({
                ...bookingData,
                scheduleDetails: {
                    ...scheduleData,
                    routeDetails: routeSnap.exists() ? { id: routeSnap.id, ...routeSnap.data() } as Route : undefined,
                    operatorDetails: operatorSnap.exists() ? { id: operatorSnap.id, ...operatorSnap.data() } as Operator : undefined,
                    busDetails: busSnap.exists() ? { id: busSnap.id, ...busSnap.data() } as Bus : undefined,
                }
            });
            setStatus('verified');
        };

        verifyBooking();
    }, [params.bookingId]);
    
    if (status === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-screen bg-muted">
                <Card className="w-full max-w-md p-8 text-center">
                    <Loader2 className="h-16 w-16 text-primary animate-spin mx-auto" />
                    <h2 className="mt-4 text-2xl font-bold">Verifying Ticket...</h2>
                    <p className="text-muted-foreground">Please wait a moment.</p>
                </Card>
            </div>
        )
    }

    return (
        <div className={`flex items-center justify-center min-h-screen ${status === 'verified' ? 'bg-green-100 dark:bg-green-900/20' : 'bg-red-100 dark:bg-red-900/20'}`}>
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    {status === 'verified' ? (
                        <>
                            <CheckCircle2 className="mx-auto h-20 w-20 text-green-500" />
                            <CardTitle className="text-3xl font-bold mt-4 text-green-600">Ticket Verified</CardTitle>
                        </>
                    ) : (
                         <>
                            <XCircle className="mx-auto h-20 w-20 text-red-500" />
                            <CardTitle className="text-3xl font-bold mt-4 text-red-600">Invalid Ticket</CardTitle>
                         </>
                    )}
                </CardHeader>
                <CardContent className="space-y-4">
                    {status === 'verified' && bookingInfo && (
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Booking ID:</span>
                                <span className="font-semibold">{bookingInfo.id}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Passenger:</span>
                                <span className="font-semibold">{bookingInfo.passenger}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Seats:</span>
                                <span className="font-semibold">{bookingInfo.seats.join(', ')}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Route:</span>
                                <span className="font-semibold">{bookingInfo.scheduleDetails?.routeDetails?.from} to {bookingInfo.scheduleDetails?.routeDetails?.to}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Date:</span>
                                <span className="font-semibold">{new Date(bookingInfo.date).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Departure:</span>
                                <span className="font-semibold">{bookingInfo.scheduleDetails?.departure}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Bus:</span>
                                <span className="font-semibold">{bookingInfo.scheduleDetails?.busDetails?.numberPlate}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-muted-foreground">Operator:</span>
                                <span className="font-semibold">{bookingInfo.scheduleDetails?.operatorDetails?.name}</span>
                            </div>
                        </div>
                    )}
                     {status === 'invalid' && (
                        <div className="text-center bg-red-50 dark:bg-red-900/30 p-4 rounded-md">
                            <p className="font-semibold text-red-700 dark:text-red-300">Reason:</p>
                            <p className="text-muted-foreground">{invalidReason}</p>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                    <Button asChild className="w-full" variant="outline">
                        <Link href="/admin/scan">Scan Another Ticket</Link>
                    </Button>
                    <Button asChild className="w-full" variant="ghost">
                        <Link href="/admin">
                            <Home className="mr-2 h-4 w-4" />
                            Back to Admin Dashboard
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
