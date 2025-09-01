
"use server";

import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  orderBy,
  writeBatch,
  where
} from "firebase/firestore";
import type { Booking, Route, Schedule, Operator, BookingWithDetails, ScheduleWithDetails, Bus } from "@/lib/types";

// Note: Seeding bookings is not ideal as they should be created dynamically.
// The old seeding function is removed to prevent errors.

export async function getBookings(): Promise<Booking[]> {
  const bookingsCol = collection(db, "bookings");
  const q = query(bookingsCol, orderBy("date", "desc"));
  const bookingSnapshot = await getDocs(q);
  const bookingList = bookingSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Booking[];
  return bookingList;
}

export async function getBookingsWithDetails(): Promise<BookingWithDetails[]> {
    const bookings = await getBookings();
    if (bookings.length === 0) return [];
    
    // Create maps for efficient lookups
    const routeIds = [...new Set(bookings.map(b => b.routeId))];
    const scheduleIds = [...new Set(bookings.map(b => b.scheduleId))];

    const [routesSnapshot, schedulesSnapshot] = await Promise.all([
        getDocs(query(collection(db, "routes"), where('__name__', 'in', routeIds))),
        getDocs(query(collection(db, "schedules"), where('__name__', 'in', scheduleIds))),
    ]);

    const routesMap = new Map(routesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Route]));
    const schedulesMap = new Map(schedulesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Schedule]));
    
    const operatorIds = [...new Set(Array.from(schedulesMap.values()).map(s => s.operatorId))];
    const busIds = [...new Set(Array.from(schedulesMap.values()).map(s => s.busId))];

    const [agenciesSnapshot, busesSnapshot] = await Promise.all([
        getDocs(query(collection(db, "agencies"), where('__name__', 'in', operatorIds))),
        getDocs(query(collection(db, "buses"), where('__name__', 'in', busIds))),
    ]);

    const agenciesMap = new Map(agenciesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Operator]));
    const busesMap = new Map(busesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Bus]));

    const bookingsWithDetails = bookings.map(booking => {
        const scheduleData = schedulesMap.get(booking.scheduleId);
        const routeData = routesMap.get(booking.routeId);

        let scheduleWithDetails: ScheduleWithDetails | undefined;
        if (scheduleData && routeData) {
            const operator = agenciesMap.get(scheduleData.operatorId);
            const bus = busesMap.get(scheduleData.busId);
            if (operator && bus) {
                 scheduleWithDetails = { ...scheduleData, route: routeData, operator, bus };
            }
        }
        
        return { ...booking, route: routeData, schedule: scheduleWithDetails };
    }).filter((b): b is BookingWithDetails => !!b.route && !!b.schedule);

    return bookingsWithDetails;
}
