
"use client";

import Link from 'next/link';
import { notFound, useParams, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Download, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { allSchedules, allRoutes } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import React, { useEffect } from 'react';
import { BookingDetails } from '@/lib/types';

type ConfirmationPageProps = {};

const TicketShape = ({ bookingId, schedule, route, preferredSeats, date, passengerName, passengerAge, passengerGender }: { 
    bookingId: string; 
    schedule: any, 
    route: any, 
    preferredSeats: string[], 
    date: string | null,
    passengerName: string | null,
    passengerAge: string | null,
    passengerGender: string | null,
}) => {
    const formattedDate = date ? new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'N/A';
    
    return (
    <div id="ticket" className={cn("bg-white text-gray-800 rounded-2xl shadow-lg relative")}>
        <div className="absolute top-1/2 -translate-y-1/2 -left-5 w-10 h-10 bg-gray-900 rounded-full print:bg-background"></div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-5 w-10 h-10 bg-gray-900 rounded-full print:bg-background"></div>
        <div className="p-8">
            {/* Top Part */}
            <div className="flex justify-between items-start pb-4">
                <div>
                    <p className="text-sm text-gray-500">Bus Number</p>
                    <p className="font-bold text-lg">YS-786</p>
                </div>
                <Ticket className="w-8 h-8 text-gray-400" />
            </div>

            {/* Route */}
            <div className="flex items-center justify-between my-4">
                <div>
                    <p className="text-4xl font-bold">{route.from.substring(0,3).toUpperCase()}</p>
                    <p className="text-gray-500">{route.from}</p>
                </div>
                 <div className="flex flex-col items-center">
                    <div className="w-full border-t-2 border-dashed border-gray-300"></div>
                </div>
                 <div>
                    <p className="text-4xl font-bold text-right">{route.to.substring(0,3).toUpperCase()}</p>
                    <p className="text-gray-500 text-right">{route.to}</p>
                </div>
            </div>

             {/* Details */}
             <div className="grid grid-cols-2 gap-x-4 gap-y-6 my-6 text-sm">
                <div>
                    <p className="text-gray-500">Boarding Time</p>
                    <p className="font-semibold">{schedule.departure}</p>
                </div>
                 <div>
                    <p className="text-gray-500">Departure</p>
                    <p className="font-semibold">{schedule.departure}</p>
                </div>
                 <div>
                    <p className="text-gray-500">Passenger</p>
                    <p className="font-semibold">{passengerName || 'N/A'}</p>
                </div>
                 <div>
                    <p className="text-gray-500">Date</p>
                    <p className="font-semibold">{formattedDate}</p>
                </div>
                <div>
                    <p className="text-gray-500">Age</p>
                    <p className="font-semibold">{passengerAge || 'N/A'}</p>
                </div>
                 <div>
                    <p className="text-gray-500">Gender</p>
                    <p className="font-semibold capitalize">{passengerGender || 'N/A'}</p>
                </div>
            </div>

            {/* Separator */}
            <div className="border-t-2 border-dashed border-gray-300 my-4 -mx-8 relative">
                 <div className="absolute -top-5 -left-5 w-10 h-10 bg-gray-900 rounded-full print:bg-background"></div>
                 <div className="absolute -top-5 -right-5 w-10 h-10 bg-gray-900 rounded-full print:bg-background"></div>
            </div>

            {/* Bottom Part */}
            <div className="flex items-center justify-between pt-4">
                 <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm flex-1">
                    <div>
                        <p className="text-gray-500">Class</p>
                        <p className="font-semibold">Economic</p>
                    </div>
                     <div>
                        <p className="text-gray-500">Seat</p>
                        <p className="font-semibold">{preferredSeats.join(', ')}</p>
                    </div>
                </div>
                <div className="w-24 h-24 relative">
                     <Image src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${bookingId}`} alt="QR Code" width={100} height={100} />
                </div>
            </div>
        </div>
    </div>
)};


export default function ConfirmationPage({}: ConfirmationPageProps) {
  const params = useParams<{ bookingId: string }>();
  const searchParams = useSearchParams();

  const bookingId = params.bookingId;
  const scheduleId = searchParams.get('scheduleId');
  const seats = searchParams.get('seats');
  const date = searchParams.get('date');
  const passengerName = searchParams.get('passengerName');
  const passengerAge = searchParams.get('passengerAge');
  const passengerGender = searchParams.get('passengerGender');
  
  const schedule = allSchedules.find(s => s.id === scheduleId);
  if (!schedule) notFound();

  const route = allRoutes.find(r => r.id === schedule.routeId);
  if (!route) notFound();

  const preferredSeats = seats?.split(',') || [];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const newBooking: BookingDetails = {
        bookingId,
        schedule,
        route,
        date: date || new Date().toISOString(),
        preferredSeats,
        passengerName: passengerName || 'N/A',
        passengerAge: passengerAge || 'N/A',
        passengerGender: passengerGender || 'N/A',
      };
      
      const storedBookingsRaw = localStorage.getItem('myBookings');
      const storedBookings: BookingDetails[] = storedBookingsRaw ? JSON.parse(storedBookingsRaw) : [];

      const existingBookingIndex = storedBookings.findIndex(b => b.bookingId === newBooking.bookingId);

      if (existingBookingIndex > -1) {
        storedBookings[existingBookingIndex] = newBooking;
      } else {
        storedBookings.push(newBooking);
      }
      
      localStorage.setItem('myBookings', JSON.stringify(storedBookings));
    }
  }, [bookingId, schedule, route, date, preferredSeats, passengerName, passengerAge, passengerGender]);


  const handleDownload = () => {
      window.print();
  }

  return (
    <div className="bg-gray-900 min-h-screen p-4 flex flex-col justify-center items-center print:bg-white print:p-0">
        <div className="w-full max-w-sm mx-auto print:max-w-full print:m-0 print:p-0">
             <div className="flex justify-between items-center mb-6 text-white print:hidden">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/">
                        <ArrowLeft />
                    </Link>
                </Button>
                <h1 className="text-xl font-bold">Boarding Pass</h1>
                <div className="w-10 h-10 rounded-full bg-gray-600 relative overflow-hidden">
                     <Image src="https://i.pravatar.cc/150" alt="User" fill style={{objectFit: "cover"}} data-ai-hint="profile picture" />
                </div>
            </div>

            <TicketShape 
                bookingId={bookingId} 
                schedule={schedule} 
                route={route} 
                preferredSeats={preferredSeats} 
                date={date || null}
                passengerName={passengerName}
                passengerAge={passengerAge}
                passengerGender={passengerGender}
            />

            <div className="mt-8 print:hidden">
                 <Button onClick={handleDownload} className="w-full h-14 text-lg bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Download className="mr-2"/>
                    Download Ticket
                </Button>
            </div>
        </div>
    </div>
  );
}
