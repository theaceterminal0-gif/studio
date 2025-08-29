import type { Route, Schedule, SeatLayout, Operator, Amenity, Booking } from "@/lib/types";

export const allRoutes: Route[] = [
  { id: "KTM-PKR", from: "Kathmandu", to: "Pokhara" },
  { id: "PKR-KTM", from: "Pokhara", to: "Kathmandu" },
  { id: "KTM-CTR", from: "Kathmandu", to: "Chitwan" },
  { id: "CTR-KTM", from: "Chitwan", to: "Kathmandu" },
  { id: "KTM-LBN", from: "Kathmandu", to: "Lumbini" },
  { id: "LBN-KTM", from: "Lumbini", to: "Kathmandu" },
  { id: "JMN-ABD", from: "Jamnagar", to: "Ahmedabad" },
  { id: 'KTM-BRT', from: 'Kathmandu', to: 'Biratnagar' },
  { id: 'KTM-BRG', from: 'Kathmandu', to: 'Birgunj' },
  { id: 'KTM-BDP', from: 'Kathmandu', to: 'Bhadrapur' },
  { id: 'KTM-JKP', from: 'Kathmandu', to: 'Janakpur' },
  { id: 'KTM-NPG', from: 'Kathmandu', to: 'Nepalgunj' },
  { id: 'KTM-DHI', from: 'Kathmandu', to: 'Dhangadhi' },
  { id: 'KTM-BTN', from: 'Kathmandu', to: 'Butwal' },
  { id: 'KTM-DRN', from: 'Kathmandu', to: 'Dharan' },
  { id: 'PKR-BRT', from: 'Pokhara', to: 'Biratnagar' },
  { id: 'PKR-BRG', from: 'Pokhara', to: 'Birgunj' },
  { id: 'PKR-NPG', from: 'Pokhara', to: 'Nepalgunj' },
  { id: 'PKR-LBN', from: 'Pokhara', to: 'Lumbini' },
  { id: 'BRT-KTM', from: 'Biratnagar', to: 'Kathmandu' },
  { id: 'BRG-KTM', from: 'Birgunj', to: 'Kathmandu' },
  { id: 'BDP-KTM', from: 'Bhadrapur', to: 'Kathmandu' },
  { id: 'JKP-KTM', from: 'Janakpur', to: 'Kathmandu' },
  { id: 'NPG-KTM', from: 'Nepalgunj', to: 'Kathmandu' },
  { id: 'DHI-KTM', from: 'Dhangadhi', to: 'Kathmandu' },
  { id: 'BTN-KTM', from: 'Butwal', to: 'Kathmandu' },
  { id: 'DRN-KTM', from: 'Dharan', to: 'Kathmandu' },
];

const defaultSeatLayout: SeatLayout = {
  rows: 7,
  cols: 5,
  gapCol: 3,
  gapRow: 0,
  doorPos: 4,
  layout: [
    ["driver", "empty", "aisle", "seat", "empty"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["door", "door", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "seat", "seat", "seat"],
  ],
};

export const allOperators: Operator[] = [
  { id: "OP-1", name: "Sagarmatha Yatayat", phone: "9841000001", email: "info@sagarmatha.com" },
  { id: "OP-2", name: "Pokhara Express", phone: "9842000002", email: "contact@pokharaexp.com" },
  { id: "OP-3", name: "Annapurna Travels", phone: "9843000003", email: "annapurna@travels.com" },
  { id: "OP-4", name: "Jungle Safari Bus", phone: "9844000004", email: "safari@jungle.com" },
  { id: "OP-5", name: "Buddha Darshan", phone: "9845000005", email: "buddha.darshan@bus.com" },
  { id: "OP-6", name: "Lumbini Metro", phone: "9846000006", email: "metro.lumbini@service.com" },
  { id: "OP-7", name: "Nepalgunj Super", phone: "9847000007", email: "support@nepalgunjsuper.com" },
  { id: "OP-8", name: "Rara Deluxe", phone: "9848000008", email: "raradeluxe@mail.com" },
];

const amenities: Amenity[][] = [
  ["AC", "WiFi", "Water Bottle"],
  ["AC", "WiFi"],
  ["AC", "Water Bottle"],
  ["WiFi", "Charging Port"],
  ["AC", "WiFi", "Charging Port", "Luggage"],
];

const generateSchedulesForRoutes = (routes: Route[], operators: Operator[]): Schedule[] => {
  const schedules: Schedule[] = [];
  routes.forEach((route, index) => {
    const numSchedules = 1 + (index % 2);

    for (let i = 0; i < numSchedules; i++) {
      const scheduleId = `S${index * 2 + i + 1}`;
      const operator = operators[index % operators.length];
      const departureHour = 6 + (index % 12);
      const departureMinutes = (i % 2 === 0) ? 0 : 30;
      const departureTime = `${departureHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;
      const durationHours = 4 + (index % 8);
      const arrivalHour = (departureHour + durationHours) % 24;
      const arrivalTime = `${arrivalHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;
      const price = 500 + (index * 10) + (i * 50);

      schedules.push({
        id: scheduleId,
        routeId: route.id,
        operator: operator,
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

export const allSchedules: Schedule[] = generateSchedulesForRoutes(allRoutes, allOperators);

export const allBookings: Booking[] = [
    { id: 'YS-123', passenger: 'Ramesh Thapa', routeId: 'KTM-PKR', scheduleId: 'S1', seats: ['A1', 'A2'], status: 'Confirmed', date: '2024-07-28' },
    { id: 'YS-124', passenger: 'Sita Sharma', routeId: 'PKR-KTM', scheduleId: 'S3', seats: ['B3'], status: 'Pending', date: '2024-07-29' },
    { id: 'YS-125', passenger: 'Hari Bahadur', routeId: 'KTM-CTR', scheduleId: 'S5', seats: ['C1'], status: 'Confirmed', date: '2024-07-28' },
];
