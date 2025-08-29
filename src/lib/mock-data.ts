import type { Route, Schedule, SeatLayout } from "@/lib/types";

export const allRoutes: Route[] = [
  { id: "KTM-PKR", from: "Kathmandu", to: "Pokhara" },
  { id: "PKR-KTM", from: "Pokhara", to: "Kathmandu" },
  { id: "KTM-CTR", from: "Kathmandu", to: "Chitwan" },
  { id: "CTR-KTM", from: "Chitwan", to: "Kathmandu" },
  { id: "KTM-LBN", from: "Kathmandu", to: "Lumbini" },
  { id: "LBN-KTM", from: "Lumbini", to: "Kathmandu" },
];

const defaultSeatLayout: SeatLayout = {
  rows: 11,
  cols: 5,
  gapCol: 3,
  gapRow: 0,
  doorPos: 4,
  layout: [
    ["driver", "empty", "empty", "empty", "empty"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "seat", "seat", "seat"],
  ],
};

export const allSchedules: Schedule[] = [
  {
    id: "S1",
    routeId: "KTM-PKR",
    operator: {
      name: "Sagarmatha Yatayat",
    },
    departure: "07:00",
    arrival: "14:00",
    duration: "7 hours",
    price: 1200,
    amenities: ["AC", "WiFi", "Water Bottle"],
    seatLayout: defaultSeatLayout,
  },
  {
    id: "S2",
    routeId: "KTM-PKR",
    operator: {
      name: "Pokhara Express",
    },
    departure: "08:30",
    arrival: "15:30",
    duration: "7 hours",
    price: 1250,
    amenities: ["AC", "WiFi", "Charging Port", "Luggage"],
    seatLayout: defaultSeatLayout,
  },
  {
    id: "S3",
    routeId: "PKR-KTM",
    operator: {
      name: "Annapurna Travels",
    },
    departure: "09:00",
    arrival: "16:00",
    duration: "7 hours",
    price: 1100,
    amenities: ["AC", "Water Bottle"],
    seatLayout: defaultSeatLayout,
  },
  {
    id: "S4",
    routeId: "KTM-CTR",
    operator: {
      name: "Jungle Safari Bus",
    },
    departure: "07:30",
    arrival: "12:30",
    duration: "5 hours",
    price: 800,
    amenities: ["AC", "WiFi"],
    seatLayout: defaultSeatLayout,
  },
  {
    id: "S5",
    routeId: "KTM-LBN",
    operator: {
      name: "Buddha Darshan",
    },
    departure: "19:00",
    arrival: "04:00",
    duration: "9 hours",
    price: 1500,
    amenities: ["AC", "WiFi", "Water Bottle", "Charging Port", "Luggage"],
    seatLayout: defaultSeatLayout,
  },
];
