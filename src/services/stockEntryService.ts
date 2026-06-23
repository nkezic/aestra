import { Timestamp, QueryConstraint, collection, doc, getDocs, orderBy, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

//Models
import type { StockEntry, StockEntryInput, StockEntryItem } from "../models/StockEntry";

const col = collection(db, "stock_entries");

function aggregateByProduct(items: StockEntryItem[]): Map<string, number> {
    const map = new Map<string, number>();
    for (const item of items) {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
    }
    return map;
}

export async function getStockEntries(from?: Date, to?: Date): Promise<StockEntry[]> {
    const constraints: QueryConstraint[] = [orderBy("date", "desc")];
    if (from) constraints.push(where("date", ">=", Timestamp.fromDate(from)));
    if (to) constraints.push(where("date", "<=", Timestamp.fromDate(to)));

    const snap = await getDocs(query(col, ...constraints));
    return snap.docs.map((d) => {
        const data = d.data();
        return {
            id: d.id,
            date: (data.date as Timestamp).toDate(),
            items: data.items as StockEntryItem[],
            createdBy: (data.createdBy as string) ?? "",
            createdAt: data.createdAt?.toDate() ?? null
        };
    });
}

export async function addStockEntry(data: StockEntryInput): Promise<void> {
    const aggregated = aggregateByProduct(data.items);
    const productIds = [...aggregated.keys()];

    await runTransaction(db, async (transaction) => {
        const productRefs = productIds.map((id) => doc(db, "products", id));
        const snaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

        const entryRef = doc(col);
        transaction.set(entryRef, {
            date: Timestamp.fromDate(data.date),
            items: data.items,
            createdBy: auth.currentUser?.email ?? auth.currentUser?.uid ?? "unknown",
            createdAt: serverTimestamp()
        })

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = aggregated.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: current + change });
        })
    })
}

export async function updateStockEntry(id: string, oldItems: StockEntryItem[], newData: StockEntryInput,): Promise<void> {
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

        transaction.update(doc(db, "stock_entries", id), {
            date: Timestamp.fromDate(newData.date),
            items: newData.items
        })

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = netChanges.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: Math.max(0, current + change) });
        })
    })
}

export async function deleteStockEntry(id: string, items: StockEntryItem[]): Promise<void> {
    const aggregated = aggregateByProduct(items);
    const productIds = [...aggregated.keys()];

    await runTransaction(db, async (transaction) => {
        const productRefs = productIds.map((pid) => doc(db, "products", pid));
        const snaps = await Promise.all(productRefs.map((ref) => transaction.get(ref)));

        transaction.delete(doc(db, "stock_entries", id));

        productRefs.forEach((ref, i) => {
            const current = (snaps[i].data()?.currentStock as number) ?? 0;
            const change = aggregated.get(ref.id) ?? 0;
            transaction.update(ref, { currentStock: Math.max(0, current - change) });
        })
    })
}