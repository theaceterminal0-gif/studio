
export type Amenity = "AC" | "WiFi" | "Water Bottle" | "Charging Port" | "Luggage" | "Fan" | "Blankets";

export type SeatLayout = {
  rows: number;
  cols: number;
  gapCol: number;
  gapRow: number;
  doorPos: number; // row index for door
  layout: { [key: number]: ("seat" | "aisle" | "empty" | "driver" | "door")[] };
};

export type Operator = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

export type Bus = {
  numberPlate: string;
  photoUrl: string;
  driverName: string;
};

export type Schedule = {
  id:string;
  routeId: string;
  operatorId: string;
  bus: Bus;
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  amenities: Amenity[];
  seatLayout: SeatLayout;
  // bookedSeats is no longer a part of the main schedule document for scalability.
  // It will be fetched from a sub-collection.
};

// This is a helper type for displaying schedule info with populated data
export type ScheduleWithDetails = Omit<Schedule, 'operatorId' | 'routeId'> & {
  operator: Operator;
  route: Route;
  bookedSeats?: string[]; // bookedSeats is added here for client-side use
}

export type Route = {
  id: string;
  from: string;
  to: string;
  distance: number;
};

export type BookingDetails = {
  bookingId: string;
  schedule: Schedule;
  route: Route;
  date: string;
  preferredSeats: string[];
  passengerName: string;
  passengerAge: string;
  passengerGender: string;
};

export type Booking = {
  id: string;
  userId: string | null; // Can be null for guest bookings
  passenger: string;
  routeId: string;
  scheduleId: string;
  seats: string[];
  status: 'Confirmed' | 'Pending' | 'Cancelled';
  date: string;
};

export type BookingWithDetails = Booking & {
  route?: Route;
  schedule?: ScheduleWithDetails;
}
