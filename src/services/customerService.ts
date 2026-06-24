import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

//Models
import type { Customer, CustomerInput } from "../models/Customer";

const col = collection(db, "customers");

export async function getCustomers(): Promise<Customer[]> {
    const snap = await getDocs(query(col, orderBy("name", "asc")));
    return snap.docs.map((d) => {
        const data = d.data();
        return {
            id: d.id,
            name: data.name as string,
            phone: (data.phone as string) ?? "",
            email: (data.email as string) ?? "",
            city: (data.city as string) ?? "",
            note: (data.note as string) ?? "",
            createdBy: (data.createdBy as string) ?? "",
            createdAt: data.createdAt?.toDate() ?? null,
        };
    });
}

export async function addCustomer(data: CustomerInput): Promise<void> {
    await addDoc(col, {
        ...data,
        createdBy: auth.currentUser?.email ?? auth.currentUser?.uid ?? "unknown",
        createdAt: serverTimestamp(),
    });
}

export async function updateCustomer(id: string, data: CustomerInput): Promise<void> {
    await updateDoc(doc(db, "customers", id), { ...data });
}

export async function deleteCustomer(id: string): Promise<void> {
    await deleteDoc(doc(db, "customers", id));
}