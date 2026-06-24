export interface Customer {
    id: string;
    name: string;
    phone: string;
    city: string;
    note: string;
    createdBy: string;
    createdAt: Date | null;
}

export type CustomerInput = Pick<Customer, "name" | "phone" | "city" | "note">;