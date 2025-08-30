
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
} from "firebase/firestore";
import type { Booking, Route, Schedule, Operator, BookingWithDetails, ScheduleWithDetails } from "@/lib/types";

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
    
    // Optimized data fetching
    const routeDocs = await getDocs(collection(db, "routes"));
    const routesMap = new Map(routeDocs.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Route]));

    const scheduleDocs = await getDocs(collection(db, "schedules"));
    const schedulesMap = new Map(scheduleDocs.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Schedule]));
    
    const agencyDocs = await getDocs(collection(db, "agencies"));
    const agenciesMap = new Map(agencyDocs.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Operator]));

    const bookingsWithDetails = bookings.map(booking => {
        const scheduleData = schedulesMap.get(booking.scheduleId);
        const routeData = routesMap.get(booking.routeId);

        let scheduleWithDetails: ScheduleWithDetails | undefined;
        if (scheduleData && routeData) {
            const operator = agenciesMap.get(scheduleData.operatorId);
            if (operator) {
                 scheduleWithDetails = { ...scheduleData, route: routeData, operator };
            }
        }
        
        return { ...booking, route: routeData, schedule: scheduleWithDetails };
    });

    return bookingsWithDetails;
}

    