import { Timestamp, QueryConstraint, collection, doc, getDocs, orderBy, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

//Models
import { Sale, SaleInput, SaleItem } from "../models/Sale";

const col = collection(db, "sales");

function aggregateByProduct(items: SaleItem[]): Map<string, number> {
    const map = new Map<string, number>();
    for (const item of items) {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
    }
    return map;
}

export async function getSales(from?: Date, to?: Date): Promise<Sale[]> {
    const constraints: QueryConstraint[] = [orderBy("date", "desc")];
    if (from) constraints.push(where("date", ">=", Timestamp.fromDate(from)));
    if (to) constraints.push(where("date", "<=", Timestamp.fromDate(to)));

    const snap = await getDocs(query(col, ...constraints));
    return snap.docs.map((d) => {
        const data = d.data();
        return {
            id: d.id,
            date: (data.date as Timestamp).toDate(),
            customerId: (data.customerId as string) ?? "",
            customerName: (data.customerName as string) ?? "",
            note: (data.note as string) ?? "",
            items: data.items as SaleItem[],
            createdBy: (data.createdBy as string) ?? "",
            createdAt: data.createdAt?.toDate() ?? null,
        };
    });
}

export async function addSale(data: SaleInput): Promise<void> {
    const aggregated = aggregateByProduct(data.items);
    const productIds = [...aggregated.keys()];

    await runTransaction(db, async (transaction) => {
        const productRefs = productIds.map((id) => doc(db, "products", id));
        const snaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

        const saleRef = doc(col);
        transaction.set(saleRef, {
            date: Timestamp.fromDate(data.date),
            customerId: data.customerId,
            customerName: data.customerName,
            note: data.note,
            items: data.items,
            createdBy: auth.currentUser?.email ?? auth.currentUser?.uid ?? "unknown",
            createdAt: serverTimestamp(),
        });

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = aggregated.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: Math.max(0, current - change) });
        });
    });
}

export async function updateSale(id: string, oldItems: SaleItem[], newData: SaleInput): Promise<void> {
    const oldAggregated = aggregateByProduct(oldItems);
    const newAggregated = aggregateByProduct(newData.items);

    const allProductIds = new Set([...oldAggregated.keys(), ...newAggregated.keys()]);
    const netChanges = new Map<string, number>();
    for (const pid of allProductIds) {
        const net = (newAggregated.get(pid) ?? 0) - (oldAggregated.get(pid) ?? 0);
        if (net !== 0) netChanges.set(pid, net);
    }

    await runTransaction(db, async (transaction) => {
        const productRefs = [...netChanges.keys()].map((pid) => doc(db, "products", pid));
        const snaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

        transaction.update(doc(db, "sales", id), {
            date: Timestamp.fromDate(newData.date),
            customerId: newData.customerId,
            customerName: newData.customerName,
            note: newData.note,
            items: newData.items
        });

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = netChanges.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: Math.max(0, current - change) });
        });
    });
}

export async function deleteSale(id: string, items: SaleItem[]): Promise<void> {
    const aggregated = aggregateByProduct(items);
    const productIds = [...aggregated.keys()];

    await runTransaction(db, async (transaction) => {
        const productRefs = productIds.map((pid) => doc(db, "products", pid));
        const snaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

        transaction.delete(doc(db, "sales", id));

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = aggregated.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: current + change });
        });
    });
}