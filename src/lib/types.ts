

export type Amenity = "AC" | "WiFi" | "Water Bottle" | "Charging Port" | "Luggage" | "Fan" | "Blankets";

export type SeatLayoutCell = "seat" | "aisle" | "empty" | "driver" | "door";

export type SeatLayout = {
  rows: number;
  cols: number;
  layout: SeatLayoutCell[][]; // 2D array representing the grid
};

export type Operator = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

export type Bus = {
  id: string;
  numberPlate: string;
  photoUrl: string;
  interiorPhotoUrl?: string;
  driverName: string;
  totalSeats: number;
  seatLayout: SeatLayout;
};

export type Stop = {
  name: string;
  time: string;
  price: number;
};

export type Schedule = {
  id:string;
  routeId: string;
  operatorId: string;
  busId: string;
  departure: string;
  arrival: string;
  duration: string;
  price: number; // Price for the full route
  amenities: Amenity[];
  stops?: Stop[];
  unavailableSeats?: string[];
  womenOnlySeats?: string[];
};

export type ScheduleWithDetails = Omit<Schedule, 'operatorId' | 'routeId' | 'busId'> & {
  operator: Operator;
  route: Route;
  bus: Bus;
  bookedSeats?: string[]; 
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
  userId: string | null;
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
