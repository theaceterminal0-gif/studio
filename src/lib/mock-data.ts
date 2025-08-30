
import type { Route, Schedule, SeatLayout, Operator, Amenity } from "@/lib/types";

// NOTE: This data is now used to seed the Firestore database.
// After the first load of each respective admin page (routes, agencies, etc.),
// the data will be managed in Firestore.

export const allRoutes: Omit<Route, 'id'>[] = [
  // Golden Triangle & Tourist Routes
  { from: "Kathmandu", to: "Pokhara" },
  { from: "Pokhara", to: "Kathmandu" },
  { from: "Kathmandu", to: "Chitwan" },
  { from: "Chitwan", to: "Kathmandu" },
  { from: "Pokhara", to: "Chitwan" },
  { from: "Chitwan", to: "Pokhara" },
  { from: "Kathmandu", to: "Lumbini" },
  { from: "Lumbini", to: "Kathmandu" },
  { from: "Kathmandu", to: "Jomsom" },
  { from: "Kathmandu", to: "Syabrubesi" },
  
  // High Demand Inter-District
  { from: "Kathmandu", to: "Biratnagar" },
  { from: "Biratnagar", to: "Kathmandu" },
  { from: "Kathmandu", to: "Janakpur" },
  { from: "Janakpur", to: "Kathmandu" },
  { from: "Kathmandu", to: "Butwal" },
  { from: "Butwal", to: "Kathmandu" },
  { from: "Kathmandu", to: "Nepalgunj" },
  { from: "Nepalgunj", to: "Kathmandu" },
  { from: "Kathmandu", to: "Dhangadhi" },
  { from: "Dhangadhi", to: "Kathmandu" },
  { from: "Kathmandu", to: "Mahendranagar" },
  { from: "Mahendranagar", to: "Kathmandu" },

  // Regional Hubs
  { from: "Pokhara", to: "Butwal" },
  { from: "Butwal", to: "Pokhara" },
  { from: "Pokhara", to: "Baglung" },
  { from: "Baglung", to: "Pokhara" },
  { from: "Biratnagar", to: "Dharan" },
  { from: "Dharan", to: "Biratnagar" },
  { from: "Birgunj", to: "Hetauda" },
  { from: "Hetauda", to: "Birgunj" },
];

export const allOperators: Omit<Operator, 'id'>[] = [
  { name: "Sagarmatha Yatayat", phone: "9841000001", email: "info@sagarmatha.com" },
  { name: "Pokhara Express", phone: "9842000002", email: "contact@pokharaexp.com" },
  { name: "Annapurna Travels (Tourist)", phone: "9843000003", email: "annapurna@travels.com" },
  { name: "Jungle Safari Express", phone: "9844000004", email: "safari@jungle.com" },
  { name: "Buddha Darshan (Deluxe)", phone: "9845000005", email: "buddha.darshan@bus.com" },
  { name: "Lumbini Metro", phone: "9846000006", email: "metro.lumbini@service.com" },
  { name: "Nepalgunj Super Deluxe", phone: "9847000007", email: "support@nepalgunjsuper.com" },
  { name: "Rara Deluxe Express", phone: "9848000008", email: "raradeluxe@mail.com" },
  { name: "Mechi-Mahakali Express", phone: "9849000009", email: "mm@express.com"},
  { name: "Himalayan Drifters", phone: "9851000010", email: "himalayan@drifters.com"},
];

export const defaultSeatLayout: SeatLayout = {
  rows: 7,
  cols: 5,
  gapCol: 3,
  gapRow: 0,
  doorPos: 4,
  layout: {
    0: ["driver", "empty", "aisle", "seat", "empty"],
    1: ["seat", "seat", "aisle", "seat", "seat"],
    2: ["seat", "seat", "aisle", "seat", "seat"],
    3: ["door", "door", "aisle", "seat", "seat"],
    4: ["seat", "seat", "aisle", "seat", "seat"],
    5: ["seat", "seat", "aisle", "seat", "seat"],
    6: ["seat", "seat", "seat", "seat", "seat"],
  },
};

export const premiumSeatLayout: SeatLayout = {
  rows: 6,
  cols: 4,
  gapCol: 2,
  gapRow: 0,
  doorPos: 0,
  layout: {
    0: ["driver", "door", "aisle", "seat"],
    1: ["seat", "seat", "aisle", "seat"],
    2: ["seat", "seat", "aisle", "seat"],
    3: ["seat", "seat", "aisle", "seat"],
    4: ["seat", "seat", "aisle", "seat"],
    5: ["seat", "seat", "seat", "seat"],
  }
}
