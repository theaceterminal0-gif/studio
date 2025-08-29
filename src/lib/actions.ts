
"use server";

import { redirect } from "next/navigation";
import { automateBookingRequestMessaging } from "@/ai/flows/automated-booking-request-messaging";
import { getDoc, doc, addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";
import type { Schedule, Route } from "./types";

export async function createBookingRequest(formData: FormData) {
  const scheduleId = formData.get("scheduleId") as string;
  const preferredSeatsStr = formData.get("preferredSeats") as string;
  const date = formData.get("date") as string;

  // Passenger details from the form
  const passengerName = formData.get("passengerName") as string;
  const passengerPhone = formData.get("passengerPhone") as string;
  const passengerAge = formData.get("passengerAge") as string;
  const passengerGender = formData.get("passengerGender") as string;
  const passengerEmail = formData.get("passengerEmail") as string;

  const scheduleDoc = await getDoc(doc(db, "schedules", scheduleId));
  if (!scheduleDoc.exists()) {
    throw new Error("Schedule not found");
  }
  const schedule = { id: scheduleDoc.id, ...scheduleDoc.data() } as Schedule;

  const routeDoc = await getDoc(doc(db, "routes", schedule.routeId));
  if (!routeDoc.exists()) {
    throw new Error("Route not found");
  }
  const route = { id: routeDoc.id, ...routeDoc.data() } as Route;

  const preferredSeats = preferredSeatsStr.split(",");
  
  const aiInput = {
    agencyId: schedule.operatorId,
    route: `${route.from} to ${route.to}`,
    date: date,
    time: schedule.departure,
    passengerName: passengerName,
    passengerPhone: passengerPhone,
    preferredSeats: preferredSeats,
    amountPaid: schedule.price * preferredSeats.length,
  };

  try {
    const aiResponse = await automateBookingRequestMessaging(aiInput);
    console.log("AI Decision:", aiResponse.shouldSendRequest);
    console.log("AI Message:", aiResponse.message);
    // In a real app, you would now use a WhatsApp API to send `aiResponse.message`
    // if `aiResponse.shouldSendRequest` is true.
  } catch (error) {
    console.error("AI flow failed:", error);
    // Handle error, maybe show a message to the user
  }

  // Create a real booking request in the database
  const bookingId = `YS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  const newBooking = {
      id: bookingId,
      passenger: passengerName,
      routeId: schedule.routeId,
      scheduleId: schedule.id,
      seats: preferredSeats,
      status: "Pending", // Or based on payment status
      date: date
  };
  await addDoc(collection(db, "bookings"), newBooking);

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
