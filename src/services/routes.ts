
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
} from "firebase/firestore";
import type { Route } from "@/lib/types";

// Note: In a real-world application, you'd want to add error handling and validation.

export async function getRoutes(): Promise<Route[]> {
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
