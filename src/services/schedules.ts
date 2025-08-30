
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
} from "firebase/firestore";
import type { Schedule, ScheduleWithDetails, Route, Operator, Amenity } from "@/lib/types";
import { defaultSeatLayout, premiumSeatLayout } from "@/lib/mock-data";

// Seeding schedules is more complex because it depends on routes and agencies already being seeded.
async function seedSchedules() {
    const schedulesCol = collection(db, "schedules");
    const snapshot = await getDocs(schedulesCol);
    if (snapshot.empty) {
        console.log("No schedules found, seeding database...");
        
        // Get existing routes and agencies from Firestore
        const routesSnapshot = await getDocs(collection(db, "routes"));
        const routes: Route[] = routesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Route));

        const agenciesSnapshot = await getDocs(collection(db, "agencies"));
        const agencies: Operator[] = agenciesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Operator));

        if(routes.length === 0 || agencies.length === 0) {
            console.log("Cannot seed schedules without routes and agencies. Please seed them first.");
            return;
        }

        const batch = writeBatch(db);
        
        routes.forEach((route, index) => {
            // Let's create a couple of schedules for each route
            for (let i = 0; i < 2; i++) {
                const operator = agencies[(index + i) % agencies.length];
                const isTouristBus = operator.name.toLowerCase().includes("tourist");
                
                // Morning schedule
                const morningDepartureHour = 7 + i;
                const morningDeparture = `${morningDepartureHour.toString().padStart(2, '0')}:30`;
                const durationHours = 6 + (index % 6);
                const morningArrival = `${(morningDepartureHour + durationHours) % 24}:30`;
                const morningPrice = (isTouristBus ? 800 : 500) + Math.floor(durationHours * 50);
                const morningAmenities: Amenity[] = isTouristBus ? ["AC", "WiFi", "Water Bottle"] : ["Charging Port", "Fan"];
                
                const morningSchedule: Omit<Schedule, 'id'> = {
                    routeId: route.id,
                    operatorId: operator.id,
                    departure: morningDeparture,
                    arrival: morningArrival,
                    price: morningPrice,
                    duration: `${durationHours} hours`,
                    amenities: morningAmenities,
                    seatLayout: isTouristBus ? premiumSeatLayout : defaultSeatLayout,
                    bus: {
                        numberPlate: `NA ${3 + (i%4)} PA ${2000 + index * 10 + i}`,
                        driverName: `Driver ${index}${i} Morning`,
                        photoUrl: `https://picsum.photos/seed/${route.id}${i}M/600/400`,
                    }
                };
                batch.set(doc(collection(db, "schedules")), morningSchedule);
                
                // Evening/Night schedule for longer routes
                if (durationHours > 7) {
                    const eveningDepartureHour = 18 + i;
                    const eveningDeparture = `${eveningDepartureHour.toString().padStart(2, '0')}:00`;
                    const eveningArrival = `${(eveningDepartureHour + durationHours) % 24}:00`;
                    const eveningPrice = (isTouristBus ? 1000 : 700) + Math.floor(durationHours * 60);
                    const eveningAmenities: Amenity[] = isTouristBus ? ["AC", "WiFi", "Blankets"] : ["AC", "Charging Port"];

                    const eveningSchedule: Omit<Schedule, 'id'> = {
                         routeId: route.id,
                        operatorId: operator.id,
                        departure: eveningDeparture,
                        arrival: eveningArrival,
                        price: eveningPrice,
                        duration: `${durationHours} hours`,
                        amenities: eveningAmenities,
                        seatLayout: defaultSeatLayout,
                        bus: {
                            numberPlate: `NA ${5 + (i%4)} PA ${8000 + index * 10 + i}`,
                            driverName: `Driver ${index}${i} Evening`,
                            photoUrl: `https://picsum.photos/seed/${route.id}${i}E/600/400`,
                        }
                    };
                    batch.set(doc(collection(db, "schedules")), eveningSchedule);
                }
            }
        });

        await batch.commit();
        console.log("Schedules seeding complete.");
    }
}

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

    // This is not performant for large datasets, but fine for this demo.
    // In a real app, you would denormalize this data.
    const schedulesWithDetails = await Promise.all(
        schedules.map(async (schedule) => {
            const routeDoc = await getDoc(doc(db, "routes", schedule.routeId));
            const operatorDoc = await getDoc(doc(db, "agencies", schedule.operatorId));

            const route = { id: routeDoc.id, ...routeDoc.data() } as Route;
            const operator = { id: operatorDoc.id, ...operatorDoc.data() } as Operator;

            return { ...schedule, route, operator };
        })
    );
    return schedulesWithDetails;
}


export async function addSchedule(schedule: Omit<Schedule, "id">): Promise<Schedule> {
  const schedulesCol = collection(db, "schedules");
  const docRef = await addDoc(schedulesCol, schedule);
  return { id: docRef.id, ...schedule };
}

export async function updateSchedule(id: string, schedule: Partial<Omit<Schedule, "id">>): Promise<void> {
    const scheduleDoc = doc(db, "schedules", id);
    await updateDoc(scheduleDoc, schedule);
}

export async function deleteSchedule(id: string): Promise<void> {
    const scheduleDoc = doc(db, "schedules", id);
    await deleteDoc(scheduleDoc);
}
