export interface Product {
    id: string;
    name: string;
    price: number;
    currentStock: number;
    createdBy: string;
    createdAt: Date | null;
}

export type ProductInput = Pick<Product, "name" | "price">;