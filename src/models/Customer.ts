export interface Customer {
    id: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    note: string;
    createdBy: string;
    createdAt: Date | null;
}

export type CustomerInput = Pick<Customer, "name" | "phone" | "email" | "city" | "note">;