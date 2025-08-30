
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
    
    const bookingsWithDetails = await Promise.all(
        bookings.map(async (booking) => {
            let route: Route | undefined;
            let schedule: ScheduleWithDetails | undefined;

            if (booking.routeId) {
                const routeDoc = await getDoc(doc(db, "routes", booking.routeId));
                if (routeDoc.exists()) {
                    route = { id: routeDoc.id, ...routeDoc.data() } as Route;
                }
            }

            if (booking.scheduleId) {
                const scheduleDoc = await getDoc(doc(db, "schedules", booking.scheduleId));
                 if (scheduleDoc.exists()) {
                    const scheduleData = { id: scheduleDoc.id, ...scheduleDoc.data() } as Schedule;
                    
                    const operatorDoc = await getDoc(doc(db, "agencies", scheduleData.operatorId));
                    const operator = operatorDoc.exists() ? { id: operatorDoc.id, ...operatorDoc.data() } as Operator : undefined;
                    
                    schedule = { ...scheduleData, route: route!, operator: operator! };
                }
            }

            return { ...booking, route, schedule };
        })
    );

    return bookingsWithDetails;
}
