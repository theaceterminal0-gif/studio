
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
import type { Route } from "@/lib/types";
import { allRoutes as mockRoutes } from "@/lib/mock-data";

async function seedRoutes() {
    const routesCol = collection(db, "routes");
    const snapshot = await getDocs(routesCol);
    if (snapshot.empty) {
        console.log("No routes found, seeding database...");
        const batch = writeBatch(db);
        mockRoutes.forEach(route => {
            // we remove the ID because firestore will generate one.
            const { id, ...data } = route; 
            const docRef = doc(routesCol);
            batch.set(docRef, data);
        });
        await batch.commit();
        console.log("Seeding complete.");
    } else {
        console.log("Routes collection already has data.");
    }
}


// Note: In a real-world application, you'd want to add error handling and validation.
export async function getRoutes(): Promise<Route[]> {
  await seedRoutes(); // Seed the database if it's empty.

  const routesCol = collection(db, "routes");
  const q = query(routesCol, orderBy("from"));
  const routeSnapshot = await getDocs(q);
  const routeList = routeSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Route[];
  return routeList;
}

export async function addRoute(route: Omit<Route, "id">): Promise<Route> {
  const routesCol = collection(db, "routes");
  const docRef = await addDoc(routesCol, route);
  return { id: docRef.id, ...route };
}

export async function updateRoute(id: string, route: Partial<Omit<Route, "id">>): Promise<void> {
    const routeDoc = doc(db, "routes", id);
    await updateDoc(routeDoc, route);
}

export async function deleteRoute(id: string): Promise<void> {
    const routeDoc = doc(db, "routes", id);
    await deleteDoc(routeDoc);
}
