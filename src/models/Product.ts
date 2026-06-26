export interface Product {
    id: string;
    name: string;
    priceMin: number;
    priceMax: number;
    currentStock: number;
    createdBy: string;
    createdAt: Date | null;
}

export type ProductInput = Pick<Product, "name" | "priceMin" | "priceMax">;