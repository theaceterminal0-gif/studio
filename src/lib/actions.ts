"use server";

import { redirect } from "next/navigation";
import { automateBookingRequestMessaging } from "@/ai/flows/automated-booking-request-messaging";
import { allSchedules, allRoutes } from "./mock-data";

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

  const schedule = allSchedules.find((s) => s.id === scheduleId);
  if (!schedule) {
    throw new Error("Schedule not found");
  }

  const route = allRoutes.find((r) => r.id === schedule.routeId);
  if (!route) {
    throw new Error("Route not found");
  }

  const preferredSeats = preferredSeatsStr.split(",");
  
  const aiInput = {
    agencyId: schedule.operator.name.replace(/\s+/g, '-').toLowerCase(),
    route: `${route.from} to ${route.to}`,
    date: date,
    time: schedule.departure,
    passengerName: passengerName,
    passengerPhone: passengerPhone,
    preferredSeats: preferredSeats,
    amountPaid: schedule.price,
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

  // Simulate creating a booking request in the database
  const bookingId = `YS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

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
