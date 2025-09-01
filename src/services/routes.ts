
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

    // Simple check: if the number of routes in db doesn't match mock data, re-seed.
    const needsSeeding = snapshot.size !== mockRoutes.length;

    if (needsSeeding) {
        console.log("Route data mismatch, re-seeding database...");
        
        // Delete old routes if they exist to ensure a clean slate
        if (!snapshot.empty) {
            const deleteBatch = writeBatch(db);
            snapshot.docs.forEach(doc => {
                deleteBatch.delete(doc.ref);
            });
            await deleteBatch.commit();
            console.log("Old routes deleted.");
        }

        // Add new routes from mock data
        const addBatch = writeBatch(db);
        mockRoutes.forEach(route => {
            const docRef = doc(routesCol);
            addBatch.set(docRef, route);
        });
        await addBatch.commit();
        console.log("Route re-seeding complete.");
    }
}


// Note: In a real-world application, you'd want to add error handling and validation.
export async function getRoutes(): Promise<Route[]> {
  await seedRoutes(); // Seed the database if it's empty or outdated.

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

    