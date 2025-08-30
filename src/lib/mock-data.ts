
import type { Route, SeatLayout, Operator, Amenity } from "@/lib/types";

// NOTE: This data is used to seed the Firestore database.
// After the first load of each respective admin page (routes, agencies, etc.),
// the data will be managed in Firestore.

export const allRoutes: Omit<Route, 'id'>[] = [
    // Popular Tourist Routes
    { from: "Kathmandu", to: "Pokhara", distance: 200 },
    { from: "Kathmandu", to: "Chitwan", distance: 165 },
    { from: "Pokhara", to: "Chitwan", distance: 150 },
    { from: "Kathmandu", to: "Lumbini", distance: 280 },
    { from: "Kathmandu", to: "Jomsom", distance: 360 }, // Via Pokhara
    { from: "Kathmandu", to: "Jiri", distance: 190 },
    { from: "Kathmandu", to: "Syabrubesi", distance: 122 },

    // High Demand Inter-District from Kathmandu
    { from: "Kathmandu", to: "Biratnagar", distance: 540 },
    { from: "Kathmandu", to: "Janakpur", distance: 385 },
    { from: "Kathmandu", to: "Butwal", distance: 275 },
    { from: "Kathmandu", to: "Nepalgunj", distance: 518 },
    { from: "Kathmandu", to: "Dhangadhi", distance: 678 },
    { from: "Kathmandu", to: "Mahendranagar", distance: 735 },
    { from: "Kathmandu", to: "Birgunj", distance: 135 },

    // From Other Hubs (and reverse routes)
    { from: "Pokhara", to: "Kathmandu", distance: 200 },
    { from: "Chitwan", to: "Kathmandu", distance: 165 },
    { from: "Lumbini", to: "Kathmandu", distance: 280 },
    { from: "Pokhara", to: "Butwal", distance: 105 },
    { from: "Biratnagar", to: "Dharan", distance: 42 },
    { from: "Birgunj", to: "Hetauda", distance: 39 },
];


export const allOperators: Omit<Operator, 'id'>[] = [
  { name: "Sagarmatha Yatayat", phone: "9841000001", email: "info@sagarmatha.com" },
  { name: "Pokhara Express", phone: "9842000002", email: "contact@pokharaexp.com" },
  { name: "Annapurna Tourist", phone: "9843000003", email: "annapurna@travels.com" },
  { name: "Jungle Safari Express", phone: "9844000004", email: "safari@jungle.com" },
  { name: "Buddha Darshan Deluxe", phone: "9845000005", email: "buddha.darshan@bus.com" },
  { name: "Lumbini Metro", phone: "9846000006", email: "metro.lumbini@service.com" },
  { name: "Nepalgunj Super", phone: "9847000007", email: "support@nepalgunjsuper.com" },
  { name: "Mechi-Mahakali Express", phone: "9849000009", email: "mm@express.com"},
  { name: "Himalayan Drifters", phone: "9851000010", email: "himalayan@drifters.com"},
  { name: "Trishuli Sewa", phone: "9851000011", email: "info@trishuli.com" },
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
