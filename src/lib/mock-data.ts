import type { Route, Schedule, SeatLayout, Operator, Amenity, Booking } from "@/lib/types";

// NOTE: This data is now used to seed the Firestore database.
// After the first load of each respective admin page (routes, agencies, etc.),
// the data will be managed in Firestore.

export const allRoutes: Omit<Route, 'id'>[] = [
  { from: "Kathmandu", to: "Pokhara" },
  { from: "Pokhara", to: "Kathmandu" },
  { from: "Kathmandu", to: "Chitwan" },
  { from: "Chitwan", to: "Kathmandu" },
  { from: "Kathmandu", to: "Lumbini" },
  { from: "Lumbini", to: "Kathmandu" },
  { from: "Jamnagar", to: "Ahmedabad" },
  { from: 'Kathmandu', to: 'Biratnagar' },
  { from: 'Kathmandu', to: 'Birgunj' },
  { from: 'Kathmandu', to: 'Bhadrapur' },
  { from: 'Kathmandu', to: 'Janakpur' },
  { from: 'Kathmandu', to: 'Nepalgunj' },
  { from: 'Kathmandu', to: 'Dhangadhi' },
  { from: 'Kathmandu', to: 'Butwal' },
  { from: 'Kathmandu', to: 'Dharan' },
  { from: 'Pokhara', to: 'Biratnagar' },
  { from: 'Pokhara', to: 'Birgunj' },
  { from: 'Pokhara', to: 'Nepalgunj' },
  { from: 'Pokhara', to: 'Lumbini' },
  { from: 'Biratnagar', to: 'Kathmandu' },
  { from: 'Birgunj', to: 'Kathmandu' },
  { from: 'Bhadrapur', to: 'Kathmandu' },
  { from: 'Janakpur', to: 'Kathmandu' },
  { from: 'Nepalgunj', to: 'Kathmandu' },
  { from: 'Dhangadhi', to: 'Kathmandu' },
  { from: 'Butwal', to: 'Kathmandu' },
  { from: 'Dharan', to: 'Kathmandu' },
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

export const allOperators: Omit<Operator, 'id'>[] = [
  { name: "Sagarmatha Yatayat", phone: "9841000001", email: "info@sagarmatha.com" },
  { name: "Pokhara Express", phone: "9842000002", email: "contact@pokharaexp.com" },
  { name: "Annapurna Travels", phone: "9843000003", email: "annapurna@travels.com" },
  { name: "Jungle Safari Bus", phone: "9844000004", email: "safari@jungle.com" },
  { name: "Buddha Darshan", phone: "9845000005", email: "buddha.darshan@bus.com" },
  { name: "Lumbini Metro", phone: "9846000006", email: "metro.lumbini@service.com" },
  { name: "Nepalgunj Super", phone: "9847000007", email: "support@nepalgunjsuper.com" },
  { name: "Rara Deluxe", phone: "9848000008", email: "raradeluxe@mail.com" },
];

const amenities: Amenity[][] = [
  ["AC", "WiFi", "Water Bottle"],
  ["AC", "WiFi"],
  ["AC", "Water Bottle"],
  ["WiFi", "Charging Port"],
  ["AC", "WiFi", "Charging Port", "Luggage"],
];

const generateSchedulesForRoutes = (routes: Route[], operators: Operator[]): Omit<Schedule, 'id'>[] => {
  const schedules: Omit<Schedule, 'id'>[] = [];
  routes.forEach((route, index) => {
    const numSchedules = 1 + (index % 2);

    for (let i = 0; i < numSchedules; i++) {
      const operator = operators[index % operators.length];
      const departureHour = 6 + (index % 12);
      const departureMinutes = (i % 2 === 0) ? 0 : 30;
      const departureTime = `${departureHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;
      const durationHours = 4 + (index % 8);
      const arrivalHour = (departureHour + durationHours) % 24;
      const arrivalTime = `${arrivalHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;
      const price = 500 + (index * 10) + (i * 50);
      const scheduleId = `${route.id}-${operator.id}-${departureHour}${departureMinutes}`;

      schedules.push({
        routeId: route.id,
        operatorId: operator.id,
        bus: {
          numberPlate: `BA ${2 + i} PA ${1000 + index * 10 + i}`,
          photoUrl: `https://picsum.photos/seed/${scheduleId}/600/400`,
          driverName: `Driver ${index}${i}`,
        },
        departure: departureTime,
        arrival: arrivalTime,
        duration: `${durationHours} hours`,
        price: price,
        amenities: amenities[index % amenities.length],
        seatLayout: defaultSeatLayout,
      });
    }
  });
  return schedules;
};

// These are generated based on IDs that will be created in Firestore.
// We can't know the IDs beforehand, so seeding schedules is more complex.
export const allSchedules: Omit<Schedule, 'id' | 'operatorId'>[] = [];


export const allBookings: Omit<Booking, 'id'>[] = [
    { passenger: 'Ramesh Thapa', routeId: 'KTM-PKR', scheduleId: 'S1', seats: ['A1', 'A2'], status: 'Confirmed', date: '2024-07-28' },
    { passenger: 'Sita Sharma', routeId: 'PKR-KTM', scheduleId: 'S3', seats: ['B3'], status: 'Pending', date: '2024-07-29' },
    { passenger: 'Hari Bahadur', routeId: 'KTM-CTR', scheduleId: 'S5', seats: ['C1'], status: 'Confirmed', date: '2024-07-28' },
];
