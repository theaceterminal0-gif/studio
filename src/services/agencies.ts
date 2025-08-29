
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
import type { Operator } from "@/lib/types";
import { allOperators as mockOperators } from "@/lib/mock-data";

async function seedAgencies() {
    const agenciesCol = collection(db, "agencies");
    const snapshot = await getDocs(agenciesCol);
    if (snapshot.empty) {
        console.log("No agencies found, seeding database...");
        const batch = writeBatch(db);
        mockOperators.forEach(agency => {
            const docRef = doc(collection(db, "agencies"));
            batch.set(docRef, agency);
        });
        await batch.commit();
        console.log("Agency seeding complete.");
    }
}

export async function getAgencies(): Promise<Operator[]> {
  await seedAgencies();

  const agenciesCol = collection(db, "agencies");
  const q = query(agenciesCol, orderBy("name"));
  const agencySnapshot = await getDocs(q);
  const agencyList = agencySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Operator[];
  return agencyList;
}

export async function addAgency(agency: Omit<Operator, "id">): Promise<Operator> {
  const agenciesCol = collection(db, "agencies");
  const docRef = await addDoc(agenciesCol, agency);
  return { id: docRef.id, ...agency };
}

export async function updateAgency(id: string, agency: Partial<Omit<Operator, "id">>): Promise<void> {
    const agencyDoc = doc(db, "agencies", id);
    await updateDoc(agencyDoc, agency);
}

export async function deleteAgency(id: string): Promise<void> {
    const agencyDoc = doc(db, "agencies", id);
    await deleteDoc(agencyDoc);
}
