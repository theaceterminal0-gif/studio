
import type { Route, SeatLayout, Operator, Amenity } from "@/lib/types";

// NOTE: This data is used to seed the Firestore database.
// After the first load of each respective admin page (routes, agencies, etc.),
// the data will be managed in Firestore.

export const allRoutes: Omit<Route, 'id'>[] = [
    // Golden Triangle & Major Tourist Routes
    { from: "Kathmandu (काठमाडौं)", to: "Pokhara (पोखरा)", distance: 200 },
    { from: "Pokhara (पोखरा)", to: "Kathmandu (काठमाडौं)", distance: 200 },
    { from: "Kathmandu (काठमाडौं)", to: "Chitwan (चितवन)", distance: 165 },
    { from: "Chitwan (चितवन)", to: "Kathmandu (काठमाडौं)", distance: 165 },
    { from: "Pokhara (पोखरा)", to: "Chitwan (चितवन)", distance: 150 },
    { from: "Kathmandu (काठमाडौं)", to: "Lumbini (लुम्बिनी)", distance: 280 },
    { from: "Lumbini (लुम्बिनी)", to: "Kathmandu (काठमाडौं)", distance: 280 },
    { from: "Pokhara (पोखरा)", to: "Lumbini (लुम्बिनी)", distance: 170 },

    // Mountain & Hill Routes from Kathmandu
    { from: "Kathmandu (काठमाडौं)", to: "Jiri (जिरी)", distance: 190 },
    { from: "Kathmandu (काठमाडौं)", to: "Syabrubesi (स्याउरुबेसी)", distance: 122 },
    { from: "Kathmandu (काठमाडौं)", to: "Dhulikhel (धुलिखेल)", distance: 30 },
    
    // High Demand Inter-City Routes
    { from: "Kathmandu (काठमाडौं)", to: "Biratnagar (विराटनगर)", distance: 540 },
    { from: "Kathmandu (काठमाडौं)", to: "Janakpur (जनकपुर)", distance: 385 },
    { from: "Kathmandu (काठमाडौं)", to: "Butwal (बुटवल)", distance: 275 },
    { from: "Butwal (बुटवल)", to: "Kathmandu (काठमाडौं)", distance: 275 },
    { from: "Kathmandu (काठमाडौं)", to: "Nepalgunj (नेपालगन्ज)", distance: 518 },
    { from: "Kathmandu (काठमाडौं)", to: "Dhangadhi (धनगढी)", distance: 678 },
    { from: "Kathmandu (काठमाडौं)", to: "Birgunj (वीरगन्ज)", distance: 135 },

    // Regional Hub Connections
    { from: "Pokhara (पोखरा)", to: "Butwal (बुटवल)", distance: 105 },
    { from: "Biratnagar (विराटनगर)", to: "Dharan (धरान)", distance: 42 },
];


export const allOperators: Omit<Operator, 'id'>[] = [
  { name: "Sagarmatha VIP Tours", phone: "9841000001", email: "info@sagarmatha.com" },
  { name: "Pokhara Jagadamba Super", phone: "9842000002", email: "contact@jagadamba.com" },
  { name: "Annapurna Tourist Deluxe", phone: "9843000003", email: "annapurna@travels.com" },
  { name: "Chitwan Safari Express", phone: "9844000004", email: "safari@jungle.com" },
  { name: "Buddha Darshan Deluxe", phone: "9845000005", email: "buddha.darshan@bus.com" },
  { name: "Lumbini Metro AC", phone: "9846000006", email: "metro.lumbini@service.com" },
  { name: "Nepalgunj Super Express", phone: "9847000007", email: "support@nepalgunjsuper.com" },
  { name: "Mechi-Mahakali Yatayat", phone: "9849000009", email: "mm@express.com"},
  { name: "Himalayan Drifters", phone: "9851000010", email: "himalayan@drifters.com"},
  { name: "Trishuli Riverside Travel", phone: "9851000011", email: "info@trishuli.com" },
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
