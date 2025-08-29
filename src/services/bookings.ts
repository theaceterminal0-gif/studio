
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
import { allBookings as mockBookings } from "@/lib/mock-data";

// Note: Seeding bookings is tricky due to dependencies.
// This is a placeholder and might not align perfectly with dynamic schedule/route IDs.
async function seedBookings() {
    const bookingsCol = collection(db, "bookings");
    const snapshot = await getDocs(bookingsCol);
    if (snapshot.empty) {
        console.log("No bookings found, seeding database...");
        const batch = writeBatch(db);
        mockBookings.forEach(booking => {
            const docRef = doc(collection(db, "bookings"));
            batch.set(docRef, {...booking, userId: 'mockUserId'}); // Add a mock user ID
        });
        await batch.commit();
        console.log("Bookings seeding complete.");
    }
}

export async function getBookings(): Promise<Booking[]> {
  // await seedBookings(); // Seeding is disabled for bookings to avoid conflicts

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
