export interface StockEntryItem {
    productId: string;
    productName: string;
    quantity: number;
}

export interface StockEntry {
    id: string;
    date: Date;
    items: StockEntryItem[];
    createdBy: string;
    createdAt: Date | null;
}

export type StockEntryInput = Pick<StockEntry, "date" | "items">;