import Link from 'next/link';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft, Download, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { allSchedules, allRoutes } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

type ConfirmationPageProps = {
  params: { bookingId: string };
  searchParams: {
    scheduleId?: string;
    seats?: string;
    date?: string;
  };
};

const TicketShape = ({ className }: { className?: string }) => (
    <div className={cn("bg-white text-gray-800 rounded-2xl shadow-lg relative", className)}>
        <div className="absolute top-1/2 -translate-y-1/2 -left-5 w-10 h-10 bg-gray-900 rounded-full"></div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-5 w-10 h-10 bg-gray-900 rounded-full"></div>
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
                    <p className="text-4xl font-bold">KTM</p>
                    <p className="text-gray-500">Kathmandu</p>
                </div>
                 <div className="flex flex-col items-center">
                    <div className="w-full border-t-2 border-dashed border-gray-300"></div>
                </div>
                 <div>
                    <p className="text-4xl font-bold text-right">NPG</p>
                    <p className="text-gray-500 text-right">Nepalgunj</p>
                </div>
            </div>

             {/* Details */}
             <div className="grid grid-cols-2 gap-x-4 gap-y-6 my-6 text-sm">
                <div>
                    <p className="text-gray-500">Boarding Time</p>
                    <p className="font-semibold">08:40 AM</p>
                </div>
                 <div>
                    <p className="text-gray-500">Departure</p>
                    <p className="font-semibold">09:00 AM</p>
                </div>
                 <div>
                    <p className="text-gray-500">Passenger</p>
                    <p className="font-semibold">John Doe</p>
                </div>
                 <div>
                    <p className="text-gray-500">Date</p>
                    <p className="font-semibold">21/04/2019</p>
                </div>
            </div>

            {/* Separator */}
            <div className="border-t-2 border-dashed border-gray-300 my-4 -mx-8 relative">
                 <div className="absolute -top-5 -left-5 w-10 h-10 bg-gray-900 rounded-full"></div>
                 <div className="absolute -top-5 -right-5 w-10 h-10 bg-gray-900 rounded-full"></div>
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
                        <p className="font-semibold">21, 22</p>
                    </div>
                </div>
                <div className="w-24 h-24 relative">
                     <Image src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=YS-12345" alt="QR Code" width={100} height={100} />
                </div>
            </div>
        </div>
    </div>
);


export default function ConfirmationPage({ params, searchParams }: ConfirmationPageProps) {
  const { bookingId } = params;
  const { scheduleId, seats, date } = searchParams;
  
  const schedule = allSchedules.find(s => s.id === scheduleId);
  if (!schedule) notFound();

  const route = allRoutes.find(r => r.id === schedule.routeId);
  const preferredSeats = seats?.split(',') || [];

  return (
    <div className="bg-gray-900 min-h-screen p-4 flex flex-col justify-center items-center">
        <div className="w-full max-w-sm mx-auto">
             <div className="flex justify-between items-center mb-6 text-white">
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/">
                        <ArrowLeft />
                    </Link>
                </Button>
                <h1 className="text-xl font-bold">Boarding Pass</h1>
                <div className="w-10 h-10 rounded-full bg-gray-600 relative overflow-hidden">
                     <Image src="https://i.pravatar.cc/150" alt="User" fill objectFit="cover" data-ai-hint="profile picture" />
                </div>
            </div>

            <TicketShape />

            <div className="mt-8">
                 <Button className="w-full h-14 text-lg bg-primary hover:bg-primary/90 text-primary-foreground">
                    <Download className="mr-2"/>
                    Download Ticket
                </Button>
            </div>
        </div>
    </div>
  );
}
