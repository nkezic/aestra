import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

//Models
import type { Product, ProductInput } from "../models/Product";

const col = collection(db, "products");

export async function getProducts(): Promise<Product[]> {
    const snap = await getDocs(col);
    return snap.docs.map((d) => {
        const data = d.data();
        return {
            id: d.id,
            name: data.name as string,
            priceMin: data.priceMin as number,
            priceMax: data.priceMax as number,
            currentStock: (data.currentStock as number) ?? 0,
            createdBy: (data.createdBy as string) ?? "",
            createdAt: data.createdAt?.toDate() ?? null
        }
    });
}

export async function addProduct(data: ProductInput): Promise<void> {
    await addDoc(col, {
        ...data,
        currentStock: 0,
        createdBy: auth.currentUser?.email ?? auth.currentUser?.uid ?? "unknown",
        createdAt: serverTimestamp(),
    });
}

export async function updateProduct(id: string, data: ProductInput): Promise<void> {
    await updateDoc(doc(db, "products", id), { ...data });
}

export async function deleteProduct(id: string): Promise<void> {
    await deleteDoc(doc(db, "products", id));
}