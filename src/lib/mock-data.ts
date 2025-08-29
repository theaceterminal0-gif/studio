import type { Route, Schedule, SeatLayout } from "@/lib/types";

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
  { id: 'Achham-KTM', from: 'Achham', to: 'Kathmandu' },
  { id: 'Arghakhanchi-KTM', from: 'Arghakhanchi', to: 'Kathmandu' },
  { id: 'Baglung-KTM', from: 'Baglung', to: 'Kathmandu' },
  { id: 'Baitadi-KTM', from: 'Baitadi', to: 'Kathmandu' },
  { id: 'Bajhang-KTM', from: 'Bajhang', to: 'Kathmandu' },
  { id: 'Bajura-KTM', from: 'Bajura', to: 'Kathmandu' },
  { id: 'Banke-KTM', from: 'Banke', to: 'Kathmandu' },
  { id: 'Bara-KTM', from: 'Bara', to: 'Kathmandu' },
  { id: 'Bardiya-KTM', from: 'Bardiya', to: 'Kathmandu' },
  { id: 'Bhaktapur-KTM', from: 'Bhaktapur', to: 'Kathmandu' },
  { id: 'Bhojpur-KTM', from: 'Bhojpur', to: 'Kathmandu' },
  { id: 'Dadeldhura-KTM', from: 'Dadeldhura', to: 'Kathmandu' },
  { id: 'Dailekh-KTM', from: 'Dailekh', to: 'Kathmandu' },
  { id: 'Dang-KTM', from: 'Dang', to: 'Kathmandu' },
  { id: 'Darchula-KTM', from: 'Darchula', to: 'Kathmandu' },
  { id: 'Dhading-KTM', from: 'Dhading', to: 'Kathmandu' },
  { id: 'Dhankuta-KTM', from: 'Dhankuta', to: 'Kathmandu' },
  { id: 'Dhanusa-KTM', from: 'Dhanusa', to: 'Kathmandu' },
  { id: 'Dolakha-KTM', from: 'Dolakha', to: 'Kathmandu' },
  { id: 'Dolpa-KTM', from: 'Dolpa', to: 'Kathmandu' },
  { id: 'Doti-KTM', from: 'Doti', to: 'Kathmandu' },
  { id: 'Rukum East-KTM', from: 'Rukum East', to: 'Kathmandu' },
  { id: 'Gorkha-KTM', from: 'Gorkha', to: 'Kathmandu' },
  { id: 'Gulmi-KTM', from: 'Gulmi', to: 'Kathmandu' },
  { id: 'Humla-KTM', from: 'Humla', to: 'Kathmandu' },
  { id: 'Ilam-KTM', from: 'Ilam', to: 'Kathmandu' },
  { id: 'Jajarkot-KTM', from: 'Jajarkot', to: 'Kathmandu' },
  { id: 'Jhapa-KTM', from: 'Jhapa', to: 'Kathmandu' },
  { id: 'Jumla-KTM', from: 'Jumla', to: 'Kathmandu' },
  { id: 'Kailali-KTM', from: 'Kailali', to: 'Kathmandu' },
  { id: 'Kalikot-KTM', from: 'Kalikot', to: 'Kathmandu' },
  { id: 'Kanchanpur-KTM', from: 'Kanchanpur', to: 'Kathmandu' },
  { id: 'Kapilvastu-KTM', from: 'Kapilvastu', to: 'Kathmandu' },
  { id: 'Kaski-KTM', from: 'Kaski', to: 'Kathmandu' },
  { id: 'Kavrepalanchok-KTM', from: 'Kavrepalanchok', to: 'Kathmandu' },
  { id: 'Khotang-KTM', from: 'Khotang', to: 'Kathmandu' },
  { id: 'Lalitpur-KTM', from: 'Lalitpur', to: 'Kathmandu' },
  { id: 'Lamjung-KTM', from: 'Lamjung', to: 'Kathmandu' },
  { id: 'Mahottari-KTM', from: 'Mahottari', to: 'Kathmandu' },
  { id: 'Makwanpur-KTM', from: 'Makwanpur', to: 'Kathmandu' },
  { id: 'Manang-KTM', from: 'Manang', to: 'Kathmandu' },
  { id: 'Morang-KTM', from: 'Morang', to: 'Kathmandu' },
  { id: 'Mugu-KTM', from: 'Mugu', to: 'Kathmandu' },
  { id: 'Mustang-KTM', from: 'Mustang', to: 'Kathmandu' },
  { id: 'Myagdi-KTM', from: 'Myagdi', to: 'Kathmandu' },
  { id: 'Nawalpur-KTM', from: 'Nawalpur', to: 'Kathmandu' },
  { id: 'Nuwakot-KTM', from: 'Nuwakot', to: 'Kathmandu' },
  { id: 'Okhaldhunga-KTM', from: 'Okhaldhunga', to: 'Kathmandu' },
  { id: 'Palpa-KTM', from: 'Palpa', to: 'Kathmandu' },
  { id: 'Panchthar-KTM', from: 'Panchthar', to: 'Kathmandu' },
  { id: 'Parbat-KTM', from: 'Parbat', to: 'Kathmandu' },
  { id: 'Parsa-KTM', from: 'Parsa', to: 'Kathmandu' },
  { id: 'Pyuthan-KTM', from: 'Pyuthan', to: 'Kathmandu' },
  { id: 'Ramechhap-KTM', from: 'Ramechhap', to: 'Kathmandu' },
  { id: 'Rasuwa-KTM', from: 'Rasuwa', to: 'Kathmandu' },
  { id: 'Rautahat-KTM', from: 'Rautahat', to: 'Kathmandu' },
  { id: 'Rolpa-KTM', from: 'Rolpa', to: 'Kathmandu' },
  { id: 'Rupandehi-KTM', from: 'Rupandehi', to: 'Kathmandu' },
  { id: 'Salyan-KTM', from: 'Salyan', to: 'Kathmandu' },
  { id: 'Sankhuwasabha-KTM', from: 'Sankhuwasabha', to: 'Kathmandu' },
  { id: 'Saptari-KTM', from: 'Saptari', to: 'Kathmandu' },
  { id: 'Sarlahi-KTM', from: 'Sarlahi', to: 'Kathmandu' },
  { id: 'Sindhuli-KTM', from: 'Sindhuli', to: 'Kathmandu' },
  { id: 'Sindhupalchok-KTM', from: 'Sindhupalchok', to: 'Kathmandu' },
  { id: 'Siraha-KTM', from: 'Siraha', to: 'Kathmandu' },
  { id: 'Solukhumbu-KTM', from: 'Solukhumbu', to: 'Kathmandu' },
  { id: 'Sunsari-KTM', from: 'Sunsari', to: 'Kathmandu' },
  { id: 'Surkhet-KTM', from: 'Surkhet', to: 'Kathmandu' },
  { id: 'Syangja-KTM', from: 'Syangja', to: 'Kathmandu' },
  { id: 'Tanahun-KTM', from: 'Tanahun', to: 'Kathmandu' },
  { id: 'Taplejung-KTM', from: 'Taplejung', to: 'Kathmandu' },
  { id: 'Terhathum-KTM', from: 'Terhathum', to: 'Kathmandu' },
  { id: 'Udayapur-KTM', from: 'Udayapur', to: 'Kathmandu' },
  { id: 'Rukum West-KTM', from: 'Rukum West', to: 'Kathmandu' },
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
    ["seat", "seat", "aisle", "door", "door"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "aisle", "seat", "seat"],
    ["seat", "seat", "seat", "seat", "seat"],
  ],
};

const operators = [
  "Sagarmatha Yatayat",
  "Pokhara Express",
  "Annapurna Travels",
  "Jungle Safari Bus",
  "Buddha Darshan",
  "Lumbini Metro",
  "Nepalgunj Super",
  "Rara Deluxe",
];

const amenities: Amenity[][] = [
  ["AC", "WiFi", "Water Bottle"],
  ["AC", "WiFi"],
  ["AC", "Water Bottle"],
  ["WiFi", "Charging Port"],
  ["AC", "WiFi", "Charging Port", "Luggage"],
];

const generateSchedulesForRoutes = (routes: Route[]): Schedule[] => {
  const schedules: Schedule[] = [];
  routes.forEach((route, index) => {
    // For each route, create at least one schedule
    const numSchedules = 1 + Math.floor(Math.random() * 2); // 1 to 2 schedules per route

    for (let i = 0; i < numSchedules; i++) {
      const departureHour = Math.floor(Math.random() * 12) + 6; // 6 AM to 5 PM
      const departureMinutes = Math.random() > 0.5 ? 30 : 0;
      const departureTime = `${departureHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;

      const durationHours = Math.floor(Math.random() * 8) + 4; // 4 to 11 hours
      const arrivalHour = (departureHour + durationHours) % 24;
      const arrivalTime = `${arrivalHour.toString().padStart(2, '0')}:${departureMinutes.toString().padStart(2, '0')}`;

      schedules.push({
        id: `S${index * 2 + i + 1}`,
        routeId: route.id,
        operator: {
          name: operators[Math.floor(Math.random() * operators.length)],
        },
        departure: departureTime,
        arrival: arrivalTime,
        duration: `${durationHours} hours`,
        price: Math.floor(Math.random() * 1000) + 500,
        amenities: amenities[Math.floor(Math.random() * amenities.length)],
        seatLayout: defaultSeatLayout,
      });
    }
  });
  return schedules;
};


export const allSchedules: Schedule[] = [
    ...generateSchedulesForRoutes(allRoutes),
];
