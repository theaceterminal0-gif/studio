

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
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import type { Bus } from "@/lib/types";
import { defaultSeatLayout } from "@/lib/mock-data";


async function seedBuses() {
    const busesCol = collection(db, "buses");
    const snapshot = await getDocs(busesCol);
    if (snapshot.empty) {
        console.log("No buses found, seeding some initial buses...");
        const mockBuses: Omit<Bus, 'id'>[] = [
            { 
              numberPlate: 'BA 1 PA 1234', 
              driverName: 'Ram Bahadur', 
              totalSeats: 30, 
              photoUrl: 'https://picsum.photos/seed/bus1/600/400',
              seatLayout: defaultSeatLayout,
            },
            { 
              numberPlate: 'GA 2 KHA 5678', 
              driverName: 'Sita Kumari', 
              totalSeats: 40, 
              photoUrl: 'https://picsum.photos/seed/bus2/600/400',
              seatLayout: defaultSeatLayout,
            },
        ];
        const batch = writeBatch(db);
        mockBuses.forEach(bus => {
            const docRef = doc(collection(db, "buses"));
            batch.set(docRef, bus);
        });
        await batch.commit();
        console.log("Initial buses seeded.");
    }
}

export async function getBuses(): Promise<Bus[]> {
  await seedBuses();

  const busesCol = collection(db, "buses");
  const q = query(busesCol, orderBy("numberPlate"));
  const busSnapshot = await getDocs(q);
  const busList = busSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Bus[];
  return busList;
}

export async function addBus(bus: Omit<Bus, "id">): Promise<Bus> {
  const busesCol = collection(db, "buses");
  const docRef = await addDoc(busesCol, bus);
  return { id: docRef.id, ...bus };
}

export async function updateBus(id: string, bus: Partial<Omit<Bus, "id">>): Promise<void> {
    const busDoc = doc(db, "buses", id);
    await updateDoc(busDoc, bus);
}

export async function deleteBus(id: string): Promise<void> {
    const busDoc = doc(db, "buses", id);
    await deleteDoc(busDoc);
}

export async function uploadImage(file: File, path: string): Promise<string> {
    const storage = getStorage();
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
}
