
"use server";

import { redirect } from "next/navigation";
import { automateBookingRequestMessaging } from "@/ai/flows/automated-booking-request-messaging";
import { getDoc, doc, runTransaction, collection, getDocs, query, where, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import type { Schedule, Route } from "./types";
import { revalidatePath } from "next/cache";


export async function createBookingRequest(formData: FormData) {
  const scheduleId = formData.get("scheduleId") as string;
  const preferredSeatsStr = formData.get("preferredSeats") as string;
  const date = formData.get("date") as string;

  const passengerName = formData.get("passengerName") as string;
  const passengerPhone = formData.get("passengerPhone") as string;
  const passengerAge = formData.get("passengerAge") as string;
  const passengerGender = formData.get("passengerGender") as string;
  const userId = formData.get("userId") as string | null;

  const preferredSeats = preferredSeatsStr.split(",");
  const bookingId = `YS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

  try {
    await runTransaction(db, async (transaction) => {
        const scheduleRef = doc(db, "schedules", scheduleId);
        const scheduleDoc = await transaction.get(scheduleRef);

        if (!scheduleDoc.exists()) {
            throw "Schedule not found!";
        }

        const scheduleData = scheduleDoc.data() as Schedule;
        
        // --- Scalability Improvement: Check for conflicts in the bookedSeats sub-collection ---
        const bookedSeatsRef = collection(db, "schedules", scheduleId, "bookedSeats");
        const q = query(bookedSeatsRef, where("seatId", "in", preferredSeats));
        const existingBookingsSnapshot = await getDocs(q); // Use getDocs, not transaction.get for queries

        if (!existingBookingsSnapshot.empty) {
            const bookedSeatIds = existingBookingsSnapshot.docs.map(d => d.data().seatId).join(', ');
            throw `Seats ${bookedSeatIds} have just been booked. Please choose different seats.`;
        }
        
        // Add each seat to the bookedSeats sub-collection
        const batch = writeBatch(db); // Use a batch for sub-collection writes
        preferredSeats.forEach(seatId => {
            const seatRef = doc(bookedSeatsRef);
            batch.set(seatRef, { seatId, bookingId, timestamp: new Date() });
        });
        await batch.commit();
        
        const routeDoc = await getDoc(doc(db, "routes", scheduleData.routeId));
        if (!routeDoc.exists()) {
            throw new Error("Route not found");
        }
        const route = { id: routeDoc.id, ...routeDoc.data() } as Route;

        // Create main booking document
        const bookingRef = doc(db, "bookings", bookingId);
        const newBooking = {
            id: bookingId,
            userId: userId || null,
            passenger: passengerName,
            routeId: scheduleData.routeId,
            scheduleId: scheduleId,
            seats: preferredSeats,
            status: "Confirmed",
            date: date,
        };
        transaction.set(bookingRef, newBooking); // Use transaction for the main booking doc

        // Optional: Trigger AI message flow
        try {
            const aiInput = {
                agencyId: scheduleData.operatorId,
                route: `${route.from} to ${route.to}`,
                date: date,
                time: scheduleData.departure,
                passengerName: passengerName,
                passengerPhone: passengerPhone,
                preferredSeats: preferredSeats,
                amountPaid: scheduleData.price * preferredSeats.length,
            };
            await automateBookingRequestMessaging(aiInput);
        } catch (aiError) {
            console.error("AI flow failed, but booking was successful:", aiError);
        }
    });
  } catch (e) {
    console.error("Booking transaction failed: ", e);
    throw new Error(e as string);
  }

  revalidatePath(`/booking/${scheduleId}`);
  revalidatePath(`/my-bookings`);

  const searchParams = new URLSearchParams({
    scheduleId,
    seats: preferredSeatsStr,
    date,
    passengerName,
    passengerAge,
    passengerGender,
  });

  redirect(`/confirmation/${bookingId}?${searchParams.toString()}`);
}
