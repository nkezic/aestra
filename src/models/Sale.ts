export interface SaleItem {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    priceMin: number;
    priceMax: number;
}

export interface Sale {
    id: string;
    date: Date;
    customerId: string;
    customerName: string;
    note: string;
    items: SaleItem[];
    createdBy: string;
    createdAt: Date | null;
}

export type SaleInput = Pick<Sale, "date" | "customerId" | "customerName" | "note" | "items">;