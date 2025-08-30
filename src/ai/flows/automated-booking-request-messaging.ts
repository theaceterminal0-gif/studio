'use server';
/**
 * @fileOverview An AI agent that decides when and how to send booking requests to bus operators via WhatsApp.
 *
 * - automateBookingRequestMessaging - A function that handles the decision-making process for sending booking requests.
 * - AutomateBookingRequestMessagingInput - The input type for the automateBookingRequestMessaging function.
 * - AutomateBookingRequestMessagingOutput - The return type for the automateBookingRequestMessaging function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { sendWhatsAppMessage } from '@/services/whatsapp';

const AutomateBookingRequestMessagingInputSchema = z.object({
  agencyId: z.string().describe('The ID of the bus agency.'),
  route: z.string().describe('The route of the bus.'),
  date: z.string().describe('The date of the bus trip (YYYY-MM-DD).'),
  time: z.string().describe('The departure time of the bus (HH:MM).'),
  passengerName: z.string().describe('The name of the passenger.'),
  passengerPhone: z.string().describe('The phone number of the passenger.'),
  preferredSeats: z.array(z.string()).describe('An array of preferred seat numbers.'),
  amountPaid: z.number().describe('The amount paid for the booking request.'),
});
export type AutomateBookingRequestMessagingInput = z.infer<typeof AutomateBookingRequestMessagingInputSchema>;

const AutomateBookingRequestMessagingOutputSchema = z.object({
  shouldSendRequest: z.boolean().describe('Whether the booking request should be sent to the agency.'),
  message: z.string().describe('The message to send to the agency via WhatsApp, if applicable.'),
});
export type AutomateBookingRequestMessagingOutput = z.infer<typeof AutomateBookingRequestMessagingOutputSchema>;

export async function automateBookingRequestMessaging(input: AutomateBookingRequestMessagingInput): Promise<AutomateBookingRequestMessagingOutput> {
  return automateBookingRequestMessagingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automateBookingRequestMessagingPrompt',
  input: {schema: AutomateBookingRequestMessagingInputSchema},
  output: {schema: AutomateBookingRequestMessagingOutputSchema},
  prompt: `You are an AI assistant that helps decide when and how to send booking requests to bus operators via WhatsApp.

  Consider the following factors:
  - Operator responsiveness (historical data on how quickly they confirm bookings).
  - Time of day (avoid sending requests late at night).
  - Booking urgency (how soon is the departure time?).
  - The number of preferred seats requested.  If few seats are requested, it might be easier to confirm.

  Based on these factors, determine whether the booking request should be sent to the agency.

  If the request should be sent, generate a concise and informative message to send to the agency via WhatsApp.
  The message should include the route, date, time, passenger name and phone number, preferred seats, and amount paid. The message should ask the agent to respond with the actual seat number to confirm.

  Here is the booking request information:
  Agency ID: {{{agencyId}}}
  Route: {{{route}}}
  Date: {{{date}}}
  Time: {{{time}}}
  Passenger Name: {{{passengerName}}}
  Passenger Phone: {{{passengerPhone}}}
  Preferred Seats: {{{preferredSeats}}}
  Amount Paid: {{{amountPaid}}}

  Return a JSON object with 'shouldSendRequest' (true or false) and 'message' (the WhatsApp message, if applicable). Output MUST be valid JSON.
  `,
});

const automateBookingRequestMessagingFlow = ai.defineFlow(
  {
    name: 'automateBookingRequestMessagingFlow',
    inputSchema: AutomateBookingRequestMessagingInputSchema,
    outputSchema: AutomateBookingRequestMessagingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    
    if (output?.shouldSendRequest) {
      try {
        // In a real app, you would get the agency's phone number from your database.
        const agencyPhoneNumber = "+1234567890"; // Placeholder phone number
        await sendWhatsAppMessage(agencyPhoneNumber, output.message);
        console.log("WhatsApp message sent successfully.");
      } catch (error) {
        console.error("Failed to send WhatsApp message:", error);
        // You might want to add more robust error handling here,
        // but we don't want to fail the whole booking if the message fails.
      }
    }

    return output!;
  }
);
