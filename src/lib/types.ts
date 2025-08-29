export type Amenity = "AC" | "WiFi" | "Water Bottle" | "Charging Port" | "Luggage";

export type SeatLayout = {
  rows: number;
  cols: number;
  gapCol: number;
  gapRow: number;
  doorPos: number; // row index for door
  layout: ("seat" | "aisle" | "empty" | "driver" | "door")[][];
};

export type Schedule = {
  id: string;
  routeId: string;
  operator: {
    name: string;
  };
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  amenities: Amenity[];
  seatLayout: SeatLayout;
};

export type Route = {
  id: string;
  from: string;
  to: string;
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
