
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
import type { Schedule, ScheduleWithDetails, Route, Operator } from "@/lib/types";
import { allSchedules as mockSchedules, defaultSeatLayout } from "@/lib/mock-data";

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
            const operator = agencies[index % agencies.length];
            const departureHour = 7 + (index % 10);
            const departureTime = `${departureHour.toString().padStart(2, '0')}:30`;
            const durationHours = 5 + (index % 5);
            const arrivalHour = (departureHour + durationHours) % 24;
            const arrivalTime = `${arrivalHour.toString().padStart(2, '0')}:30`;
            const price = 600 + (index * 15);

            const newSchedule: Omit<Schedule, 'id'> = {
                routeId: route.id,
                operatorId: operator.id,
                departure: departureTime,
                arrival: arrivalTime,
                price: price,
                duration: `${durationHours} hours`,
                amenities: ['AC', 'WiFi'],
                seatLayout: defaultSeatLayout,
                bus: {
                    numberPlate: `NA ${3 + (index%4)} PA ${2000 + index * 15}`,
                    driverName: `Driver ${index}`,
                    photoUrl: `https://picsum.photos/seed/${route.id}/600/400`,
                }
            };
            
            const docRef = doc(collection(db, "schedules"));
            batch.set(docRef, newSchedule);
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
