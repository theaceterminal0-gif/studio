
"use server";

import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  writeBatch,
  getDoc,
  collectionGroup,
} from "firebase/firestore";
import type { Schedule, ScheduleWithDetails, Route, Operator, Amenity, Bus } from "@/lib/types";
import { standardBusLayout } from "@/lib/mock-data";

// --- Pricing Logic ---

// Returns a multiplier based on the current season
function getSeasonalPricingFactor(): number {
    const month = new Date().getMonth(); // 0 (Jan) to 11 (Dec)
    // Peak Season: Oct-Dec (9, 10, 11), Mar-May (2, 3, 4) -> 25% markup
    if ((month >= 9 && month <= 11) || (month >= 2 && month <= 4)) {
        return 1.25;
    }
    // Monsoon Season: Jun-Sep (5, 6, 7, 8) -> 15% discount
    if (month >= 5 && month <= 8) {
        return 0.85;
    }
    // Winter/Off-peak: Jan (0), Feb (1) -> Standard price
    return 1.0;
}

// Calculates base price from distance
function getPriceFromDistance(distance: number): number {
    if (distance <= 50) return 200;
    if (distance <= 100) return 350;
    if (distance <= 200) return 600;
    if (distance <= 400) return 1000;
    return 1500;
}


// --- Seeding Logic ---

async function seedSchedules() {
    const schedulesCol = collection(db, "schedules");
    const snapshot = await getDocs(schedulesCol);
    if (snapshot.empty) {
        console.log("No schedules found, seeding database...");
        
        const routesSnapshot = await getDocs(collection(db, "routes"));
        const routes: Route[] = routesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Route));

        const agenciesSnapshot = await getDocs(collection(db, "agencies"));
        const agencies: Operator[] = agenciesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Operator));

        const busesSnapshot = await getDocs(collection(db, "buses"));
        const buses: Bus[] = busesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Bus));

        if(routes.length === 0 || agencies.length === 0 || buses.length === 0) {
            console.log("Cannot seed schedules without routes, agencies, and buses. Please seed them first.");
            return;
        }

        const batch = writeBatch(db);
        const seasonalFactor = getSeasonalPricingFactor();
        
        routes.forEach((route, index) => {
            // Create 2-3 schedules for each route
            for (let i = 0; i < (route.distance > 200 ? 2 : 1) ; i++) {
                const operator = agencies[(index + i) % agencies.length];
                const bus = buses[(index + i) % buses.length];
                const isTouristBus = operator.name.toLowerCase().includes("tourist");
                const isDeluxeBus = operator.name.toLowerCase().includes("deluxe");

                const basePrice = getPriceFromDistance(route.distance);
                
                let busTypeFactor = 1.0;
                if (isTouristBus) busTypeFactor = 1.5;
                else if (isDeluxeBus) busTypeFactor = 1.2;

                const finalPrice = Math.round((basePrice * busTypeFactor * seasonalFactor) / 50) * 50;

                const amenities: Amenity[] = isTouristBus 
                    ? ["AC", "WiFi", "Water Bottle", "Blankets"] 
                    : isDeluxeBus
                    ? ["AC", "Charging Port", "Water Bottle"]
                    : ["Fan", "Charging Port"];

                const departureHour = (i % 2 === 0) ? (6 + i) : (18 + i);
                const departure = `${departureHour.toString().padStart(2, '0')}:${(i*15) % 60 === 0 ? '00' : (i*15)%60}`;
                
                const durationHours = Math.round(route.distance / 40);
                const arrival = `${(departureHour + durationHours) % 24}:${(i*15) % 60 === 0 ? '00' : (i*15)%60}`;

                const schedule: Omit<Schedule, 'id'> = {
                    routeId: route.id,
                    operatorId: operator.id,
                    busId: bus.id,
                    departure: departure,
                    arrival: arrival,
                    price: finalPrice,
                    duration: `${durationHours} hours`,
                    amenities: amenities,
                    seatLayout: standardBusLayout,
                    womenOnlySeats: ['3', '4'],
                    unavailableSeats: ['15', '16'],
                };
                batch.set(doc(collection(db, "schedules")), schedule);
            }
        });

        await batch.commit();
        console.log("Schedules seeding complete with dynamic pricing.");
    }
}


// --- Firestore Service Functions ---

export async function getSchedules(): Promise<Schedule[]> {
  await seedSchedules();
  
  const schedulesCol = collection(db, "schedules");
  const q = query(schedulesCol, orderBy("departure"));
  const scheduleSnapshot = await getDocs(q);
  const scheduleList = scheduleSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Schedule[];
  return scheduleList;
}

export async function getSchedulesWithDetails(): Promise<ScheduleWithDetails[]> {
    const schedules = await getSchedules();

    // Fetch all related data in parallel for efficiency
    const [routesSnapshot, operatorsSnapshot, busesSnapshot, allBookedSeatsSnapshot] = await Promise.all([
        getDocs(collection(db, "routes")),
        getDocs(collection(db, "agencies")),
        getDocs(collection(db, "buses")),
        getDocs(collectionGroup(db, "bookedSeats")) // Use a collection group query
    ]);

    const routesMap = new Map(routesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Route]));
    const operatorsMap = new Map(operatorsSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Operator]));
    const busesMap = new Map(busesSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() } as Bus]));
    
    // Group booked seats by their parent schedule ID
    const bookedSeatsBySchedule = new Map<string, string[]>();
    allBookedSeatsSnapshot.forEach(doc => {
        const scheduleId = doc.ref.parent.parent?.id;
        if (scheduleId) {
            if (!bookedSeatsBySchedule.has(scheduleId)) {
                bookedSeatsBySchedule.set(scheduleId, []);
            }
            bookedSeatsBySchedule.get(scheduleId)!.push(doc.data().seatId);
        }
    });

    const schedulesWithDetails = schedules.map(schedule => {
        const route = routesMap.get(schedule.routeId);
        const operator = operatorsMap.get(schedule.operatorId);
        const bus = busesMap.get(schedule.busId);
        const bookedSeats = bookedSeatsBySchedule.get(schedule.id) || [];

        if (!route || !operator || !bus) {
            console.warn(`Missing route, operator, or bus for schedule ${schedule.id}`);
            return null; 
        }

        return { ...schedule, route, operator, bus, bookedSeats };
    }).filter((s): s is ScheduleWithDetails => s !== null);

    return schedulesWithDetails;
}


export async function addSchedule(schedule: Omit<Schedule, "id">): Promise<Schedule> {
  const newScheduleData = { ...schedule, seatLayout: standardBusLayout };
  const schedulesCol = collection(db, "schedules");
  const docRef = await addDoc(schedulesCol, newScheduleData);
  return { id: docRef.id, ...newScheduleData };
}

export async function updateSchedule(id: string, schedule: Partial<Omit<Schedule, "id">>): Promise<void> {
    const scheduleDoc = doc(db, "schedules", id);
    await updateDoc(scheduleDoc, schedule);
}

export async function deleteSchedule(id: string): Promise<void> {
    const scheduleDoc = doc(db, "schedules", id);
    await deleteDoc(scheduleDoc);
}
