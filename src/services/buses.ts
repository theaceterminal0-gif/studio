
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

// Note: In a real-world application, you might want to add more robust seeding logic,
// for now, we will add buses manually via the admin UI.

async function seedBuses() {
    const busesCol = collection(db, "buses");
    const snapshot = await getDocs(busesCol);
    if (snapshot.empty) {
        console.log("No buses found, please add some via the admin panel.");
        // Example of how you might seed buses if you had mock data
        const mockBuses: Omit<Bus, 'id'>[] = [
            { numberPlate: 'BA 1 PA 1234', driverName: 'Ram Bahadur', totalSeats: 30, photoUrl: 'https://picsum.photos/seed/bus1/600/400' },
            { numberPlate: 'GA 2 KHA 5678', driverName: 'Sita Kumari', totalSeats: 40, photoUrl: 'https://picsum.photos/seed/bus2/600/400' },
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
