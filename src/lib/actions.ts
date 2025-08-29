
"use server";

import { redirect } from "next/navigation";
import { automateBookingRequestMessaging } from "@/ai/flows/automated-booking-request-messaging";
import { getDoc, doc, runTransaction, collection } from "firebase/firestore";
import { db } from "./firebase";
import { auth } from "./firebase";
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
  const userId = formData.get("userId") as string;

  if (!userId) {
      throw new Error("You must be logged in to create a booking.");
  }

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

        // Check if any of the preferred seats are already booked
        const alreadyBooked = preferredSeats.some(seat => scheduleData.bookedSeats?.includes(seat));
        if (alreadyBooked) {
            throw "One or more of the selected seats have just been booked. Please choose different seats.";
        }

        const newBookedSeats = [...(scheduleData.bookedSeats || []), ...preferredSeats];
        transaction.update(scheduleRef, { bookedSeats: newBookedSeats });
        
        const routeDoc = await getDoc(doc(db, "routes", scheduleData.routeId));
        if (!routeDoc.exists()) {
            throw new Error("Route not found");
        }
        const route = { id: routeDoc.id, ...routeDoc.data() } as Route;

        // Create booking document
        const bookingRef = doc(db, "bookings", bookingId);
        const newBooking = {
            id: bookingId,
            userId: userId,
            passenger: passengerName,
            routeId: scheduleData.routeId,
            scheduleId: scheduleId,
            seats: preferredSeats,
            status: "Confirmed",
            date: date,
        };
        transaction.set(bookingRef, newBooking);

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
    // Here you would redirect to an error page or show a toast message
    // For now, we'll re-throw the error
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
